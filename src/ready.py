"""Is everything here that SAM needs on this computer? Only Python's own library, because this runs before anything else is loaded.

graphics()   before the window: what the graphics driver needs, and the simple drawing when SAM asked for it
first_aid()  a part of the window is missing: says so in plain words and offers to install it
sound()      which sound parts are missing
room()       can something be kept on the disk
fix()        installs parts with the system's own installer. The system asks the person for the password, SAM never sees it.
"""
import glob, os, shutil, subprocess, sys, time
from pathlib import Path

# what it is for: names for Debian and Ubuntu | Arch | Fedora | openSUSE
PACKS = {
    "window": ("python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.1 gir1.2-soup-3.0 gir1.2-secret-1", "python-gobject gtk3 webkit2gtk-4.1 libsoup3 libsecret",
               "python3-gobject gtk3 webkit2gtk4.1 libsoup3 libsecret", "python3-gobject python3-gobject-Gdk typelib-1_0-Gtk-3_0 typelib-1_0-WebKit2-4_1 typelib-1_0-Soup-3_0 typelib-1_0-Secret-1"),
    "sound": ("gir1.2-gstreamer-1.0 gstreamer1.0-plugins-base gstreamer1.0-plugins-good", "gstreamer gst-plugins-base gst-plugins-good",
              "gstreamer1 gstreamer1-plugins-base gstreamer1-plugins-good", "typelib-1_0-Gst-1_0 gstreamer-plugins-base gstreamer-plugins-good"),
    "out": ("gstreamer1.0-plugins-good gstreamer1.0-alsa", "gst-plugins-good", "gstreamer1-plugins-good", "gstreamer-plugins-good"),
    "more": ("gstreamer1.0-libav gstreamer1.0-plugins-bad", "gst-libav gst-plugins-bad", "gstreamer1-plugin-libav gstreamer1-plugins-bad-free", "gstreamer-plugins-libav gstreamer-plugins-bad"),
}
FLAG = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config") / "sam-music" / "simple"  # the simple drawing is on


def system():
    """(number in PACKS, name, codename) of this Linux."""
    d = {}
    for f in ("/etc/os-release", "/usr/lib/os-release"):
        try:
            d = dict(l.split("=", 1) for l in Path(f).read_text().splitlines() if "=" in l)
            break
        except OSError:
            pass
    d = {k: v.strip("\"'") for k, v in d.items()}
    like = f"{d.get('ID', '')} {d.get('ID_LIKE', '')}".split()
    kind = next((n for n, names in enumerate((("debian", "ubuntu"), ("arch",), ("fedora", "rhel"), ("suse", "opensuse", "opensuse-tumbleweed", "opensuse-leap"))) if set(names) & set(like)), None)
    return kind, d.get("PRETTY_NAME", "this Linux"), d.get("UBUNTU_CODENAME") or d.get("VERSION_CODENAME", ""), "ubuntu" in like


def command(*needs):
    """The one line a person can type to get the parts."""
    kind = system()[0]
    if kind is None:
        return ""
    names = " ".join(dict.fromkeys(" ".join(PACKS[n][kind] for n in needs).split()))
    return "sudo " + ("apt install", "pacman -Syu --needed", "dnf install", "zypper install")[kind] + " " + names


def script(*needs):
    """What the system's installer is told: three tries, and for Ubuntu and Debian the main server when the nearest one doesn't answer."""
    kind, _, code, ubuntu = system()
    if kind is None:
        return ""
    names = " ".join(dict.fromkeys(" ".join(PACKS[n][kind] for n in needs).split()))
    if kind:
        one = ("pacman -S --needed --noconfirm", "dnf install -y", "zypper --non-interactive install")[kind - 1]
        return f"for n in 1 2 3; do {one} {names} && exit 0; sleep 3; done; exit 1"
    apt = "DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::Retries=3 -o Acquire::http::Timeout=20 -o DPkg::Lock::Timeout=60"
    s = f"{apt} install -y {names} && exit 0; {apt} update; {apt} install -y {names} && exit 0; "
    if code.isalpha():
        ring = "/usr/share/keyrings/" + ("ubuntu-archive-keyring.gpg" if ubuntu else "debian-archive-keyring.gpg")
        site = "http://archive.ubuntu.com/ubuntu" if ubuntu else "http://deb.debian.org/debian"
        rows = "\\n".join(f"deb [signed-by={ring}] {site} {code}{more} main" + (" universe" if ubuntu else "") for more in ("", "-updates"))
        s += f"t=$(mktemp -d) && chmod 755 $t && printf '{rows}\\n' > $t/s.list && o=\"-o Dir::Etc::sourcelist=$t/s.list -o Dir::Etc::sourceparts=-\" && {apt} $o update && {apt} $o install -y {names} && exit 0; "
    return s + "exit 1"


def fix(*needs):
    """True when everything was installed. Takes as long as it takes: call it in a thread."""
    line = script(*needs)
    if not line or not shutil.which("pkexec"):
        return False
    try:
        return subprocess.run(["pkexec", "sh", "-c", line], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=1800).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def graphics():
    """Before the window is made. SAM begins with the graphics chip and goes down only when the window really didn't come (see `simple`).
    Simple drawing: everything by the processor, slower but it works with every driver."""
    if "--simple" in sys.argv:
        simple(True)
    elif "--normal" in sys.argv:
        simple(False)
    on = kept() == drawing()
    if on or "--normal" not in sys.argv and only_nvidia() and not new_nvidia():  # there the window stays empty and nothing tells SAM so
        os.environ.setdefault("WEBKIT_DISABLE_DMABUF_RENDERER", "1")
    return on


def drawing():
    """What draws here: chip, driver, web part. After an update of one of them the better way is tried again."""
    text = lambda f: Path(f).read_text().strip() if os.path.isfile(f) else ""
    cards = sorted({os.path.basename(os.path.realpath(d)) for d in glob.glob("/sys/class/drm/card*/device/driver")})
    web = [os.path.basename(os.path.realpath(f)) for d in ("/usr/lib", "/usr/lib/*", "/usr/lib64") for f in glob.glob(d + "/libwebkit2gtk-4.1.so.0")]
    return " ".join([*cards, text("/sys/module/nvidia/version"), os.uname().release if "nvidia" not in cards else "", *web[:1]])


def kept():
    try:
        return FLAG.read_text()
    except (OSError, ValueError):
        return None


def simple(on):
    try:
        if on:
            FLAG.parent.mkdir(parents=True, exist_ok=True)
            FLAG.write_text(drawing())
        else:
            FLAG.unlink(missing_ok=True)
    except OSError:
        pass


def only_nvidia(cards="/sys/class/drm"):
    drivers = {os.path.basename(os.path.realpath(c / "device" / "driver")) for c in Path(cards).glob("renderD*")}
    return drivers == {"nvidia"}


def new_nvidia(module="/sys/module/nvidia/version", gbm=("/usr/lib/gbm", "/usr/lib/*/gbm", "/usr/lib64/gbm")):
    """From 555 on the driver shares its pictures with the window. Without this everything is drawn by the processor: that was the lag on a laptop with an RTX 3050."""
    try:
        return int(Path(module).read_text().split(".")[0]) >= 555 and any(glob.glob(d + "/nvidia-drm_gbm.so") for d in gbm)
    except (OSError, ValueError):
        return False


def sound():
    """What is missing for the sound: [] nothing, "sound" or "out" SAM stays silent, "more" some radio stations do."""
    try:
        import gi
        gi.require_version("Gst", "1.0")
        from gi.repository import Gst
        Gst.init(None)
    except Exception:
        return ["sound", "out", "more"]
    has = lambda *names: any(Gst.ElementFactory.find(n) for n in names)
    lost = []
    if not all(map(has, ("playbin", "souphttpsrc", "matroskademux", "opusdec", "qtdemux", "autoaudiosink"))):
        lost.append("sound")
    if not has("pulsesink", "pipewiresink", "alsasink"):
        lost.append("out")
    if not (has("avdec_aac", "faad", "fdkaacdec") and has("hlsdemux", "hlsdemux2")):
        lost.append("more")
    return lost


def room(folder):
    """Can SAM keep things on this disk? "" yes, "full" or "locked" no."""
    try:
        folder.mkdir(parents=True, exist_ok=True)
        if shutil.disk_usage(folder).free < 40_000_000:
            return "full"
        test = folder / ".try"
        test.write_bytes(b"x" * 4096)
        test.unlink()
        return ""
    except OSError as e:
        return "full" if e.errno in (28, 122) else "locked"


def show(text, line="", key=""):
    """A small window with whatever this desktop has for it. True: the person pressed [key]."""
    full = text + (f"\n\nOr type this in a terminal:\n{line}" if line else "")
    print("SAM: " + full, file=sys.stderr, flush=True)
    try:
        import gi
        gi.require_version("Gtk", "3.0")
        from gi.repository import Gtk
        if Gtk.init_check([])[0]:
            box = Gtk.MessageDialog(message_type=Gtk.MessageType.INFO, text="SAM Music", secondary_text=full)
            [l.set_selectable(True) for l in box.get_message_area().get_children()]
            box.add_button("Close", 0)
            if key:
                box.add_button(key, 1)
            yes = box.run() == 1
            box.destroy()
            while Gtk.events_pending():
                Gtk.main_iteration()
            return yes
    except Exception:
        pass
    ways = (["zenity", "--question" if key else "--info", "--title=SAM Music", "--no-markup", "--width=460", "--text=" + full] + ([f"--ok-label={key}", "--cancel-label=Close"] if key else []),
            ["kdialog", "--title", "SAM Music"] + (["--yes-label", key, "--no-label", "Close", "--yesno", full] if key else ["--msgbox", full]),
            ["xmessage", "-center", "-buttons", f"{key}:0,Close:1" if key else "Close:1", full],
            ["notify-send", "SAM Music", full])
    for way in ways:
        if shutil.which(way[0]):
            try:
                done = subprocess.run(way, stdin=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode
            except OSError:
                continue
            if done in (0, 1):
                return bool(key) and done == 0 and way[0] != "notify-send"
    return False


def again():
    """Starts SAM anew in the same place."""
    os.execv(sys.executable, [sys.executable, "-I", os.path.realpath(sys.argv[0])])


def first_aid(why=""):
    """The window can't be made. Says so, installs what is missing if the person wants, and starts SAM."""
    line = command("window", "sound", "out")
    if not line:
        show("SAM needs GTK 3, WebKitGTK 4.1, libsoup 3, libsecret, GStreamer and PyGObject. Please install them with your system’s software manager.")
        return 1
    text = "Some parts of this computer that SAM needs are not installed yet."
    if not shutil.which("pkexec"):
        show(text, line)
        return 1
    if not show(text + " SAM can install them now; your system will ask for your password.", line, "Install"):
        return 1
    if fix("window", "sound", "out"):
        again()
    show(f"That didn’t work on {system()[1]}. Check the internet connection and try again. SAM needs Ubuntu 22.04, Debian 12, Fedora 40 or newer.", line)
    return 1
