"""What the desktop itself shows and presses: the media keys, the song in the sound menu and on the lock screen (MPRIS), the sign in the tray with its menu, and notes."""
import hashlib, os, threading, time, urllib.request
from pathlib import Path
import gi
from gi.repository import Gio, GLib

NAME, PATH = "org.mpris.MediaPlayer2.sam_music", "/org/mpris/MediaPlayer2"
ROOT, PLAYER = "org.mpris.MediaPlayer2", "org.mpris.MediaPlayer2.Player"
PROPS = "org.freedesktop.DBus.Properties"
XML = f"""<node>
<interface name="{ROOT}"><method name="Raise"/><method name="Quit"/>
<property name="CanQuit" type="b" access="read"/><property name="CanRaise" type="b" access="read"/><property name="HasTrackList" type="b" access="read"/>
<property name="Identity" type="s" access="read"/><property name="DesktopEntry" type="s" access="read"/>
<property name="SupportedUriSchemes" type="as" access="read"/><property name="SupportedMimeTypes" type="as" access="read"/></interface>
<interface name="{PLAYER}"><method name="Next"/><method name="Previous"/><method name="Pause"/><method name="PlayPause"/><method name="Stop"/><method name="Play"/>
<method name="Seek"><arg direction="in" type="x" name="Offset"/></method><method name="SetPosition"><arg direction="in" type="o" name="TrackId"/><arg direction="in" type="x" name="Position"/></method>
<method name="OpenUri"><arg direction="in" type="s" name="Uri"/></method><signal name="Seeked"><arg type="x" name="Position"/></signal>
<property name="PlaybackStatus" type="s" access="read"/><property name="Rate" type="d" access="read"/><property name="MinimumRate" type="d" access="read"/><property name="MaximumRate" type="d" access="read"/>
<property name="Metadata" type="a{{sv}}" access="read"/><property name="Volume" type="d" access="readwrite"/><property name="Position" type="x" access="read"/>
<property name="CanGoNext" type="b" access="read"/><property name="CanGoPrevious" type="b" access="read"/><property name="CanPlay" type="b" access="read"/><property name="CanPause" type="b" access="read"/>
<property name="CanSeek" type="b" access="read"/><property name="CanControl" type="b" access="read"/></interface></node>"""
TRAY, MENU = "/StatusNotifierItem", "/MenuBar"
ITEM, WATCHER, LIST = "org.kde.StatusNotifierItem", "org.kde.StatusNotifierWatcher", "com.canonical.dbusmenu"
XML2 = f"""<node>
<interface name="{ITEM}"><method name="Activate"><arg direction="in" type="i"/><arg direction="in" type="i"/></method><method name="SecondaryActivate"><arg direction="in" type="i"/><arg direction="in" type="i"/></method>
<method name="ContextMenu"><arg direction="in" type="i"/><arg direction="in" type="i"/></method><method name="Scroll"><arg direction="in" type="i"/><arg direction="in" type="s"/></method>
<property name="Category" type="s" access="read"/><property name="Id" type="s" access="read"/><property name="Title" type="s" access="read"/><property name="Status" type="s" access="read"/>
<property name="IconName" type="s" access="read"/><property name="IconThemePath" type="s" access="read"/><property name="Menu" type="o" access="read"/><property name="ItemIsMenu" type="b" access="read"/>
<property name="ToolTip" type="(sa(iiay)ss)" access="read"/><signal name="NewToolTip"/><signal name="NewTitle"/><signal name="NewIcon"/></interface>
<interface name="{LIST}"><method name="GetLayout"><arg direction="in" type="i"/><arg direction="in" type="i"/><arg direction="in" type="as"/><arg direction="out" type="u"/><arg direction="out" type="(ia{{sv}}av)"/></method>
<method name="GetGroupProperties"><arg direction="in" type="ai"/><arg direction="in" type="as"/><arg direction="out" type="a(ia{{sv}})"/></method><method name="GetProperty"><arg direction="in" type="i"/><arg direction="in" type="s"/><arg direction="out" type="v"/></method>
<method name="Event"><arg direction="in" type="i"/><arg direction="in" type="s"/><arg direction="in" type="v"/><arg direction="in" type="u"/></method><method name="EventGroup"><arg direction="in" type="a(isvu)"/><arg direction="out" type="ai"/></method>
<method name="AboutToShow"><arg direction="in" type="i"/><arg direction="out" type="b"/></method><method name="AboutToShowGroup"><arg direction="in" type="ai"/><arg direction="out" type="ai"/><arg direction="out" type="ai"/></method>
<property name="Version" type="u" access="read"/><property name="TextDirection" type="s" access="read"/><property name="Status" type="s" access="read"/><property name="IconThemePath" type="as" access="read"/>
<signal name="LayoutUpdated"><arg type="u"/><arg type="i"/></signal><signal name="ItemsPropertiesUpdated"><arg type="a(ia{{sv}})"/><arg type="a(ias)"/></signal></interface></node>"""
SIGN = "in.imutechz.sam-symbolic"
V = GLib.Variant
KEYS = {"Next": "next", "Previous": "prev", "Pause": "pause", "PlayPause": "toggle", "Stop": "stop", "Play": "play"}


class Desk:
    READY = True

    def __init__(self, tell):
        self.tell, self.now, self.at, self.when, self.volume = tell, {}, 0.0, time.monotonic(), 0.7
        self.bus, self.owner, self.last, self.notes, self.keys, self.here = None, 0, {}, {}, {}, False
        self.tray, self.nth, self.menu_was, self.cover, self.said = False, 1, None, ("", ""), ""
        try:
            self.bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
            for face in Gio.DBusNodeInfo.new_for_xml(XML).interfaces:
                self.bus.register_object(PATH, face, self.called, self.asked, self.put)
            sign, menu = Gio.DBusNodeInfo.new_for_xml(XML2).interfaces
            self.bus.register_object(TRAY, sign, self.sign_called, self.sign_asked, None)
            self.bus.register_object(MENU, menu, self.menu_called, self.menu_asked, None)
            self.name = f"{ITEM}-{os.getpid()}-1"
            self.mine = Gio.bus_own_name_on_connection(self.bus, self.name, Gio.BusNameOwnerFlags.NONE, None, None)
            Gio.bus_watch_name_on_connection(self.bus, WATCHER, Gio.BusNameWatcherFlags.NONE, self.there, self.away)
            self.bus.signal_subscribe("org.freedesktop.Notifications", "org.freedesktop.Notifications", "ActionInvoked", None, None, Gio.DBusSignalFlags.NONE, self.pressed)
            self.bus.signal_subscribe("org.freedesktop.Notifications", "org.freedesktop.Notifications", "NotificationClosed", None, None, Gio.DBusSignalFlags.NONE, self.gone)
        except GLib.Error:  # a desktop without this has no media keys for SAM, nothing else is missing
            self.bus = None

    # ---- from the screens
    def do(self, what):
        do = what.get("do")
        if do == "hello":
            self.tell({"do": "tray", "on": self.tray})
        elif do == "now":
            jump = what.get("id") != self.now.get("id")
            self.now = what if what.get("id") else {}
            self.picture()
            self.renew()
            self.set(what.get("at"))
            if isinstance(what.get("volume"), (int, float)):
                self.volume = max(0, min(1, what["volume"] / 100))
            self.show()
            if not jump:
                self.moved()
        elif do == "at":
            self.set(what.get("at"))
            self.moved()
        elif do == "note":
            self.note(str(what.get("title") or "SAM Music")[:80], str(what.get("text") or "")[:300], str(what.get("place") or "")[:60], [str(k)[:60] for k in what.get("keys") or []][:4])
        elif do == "song":  # a new song began while SAM is not in front
            self.said = str(what.get("id") or "")
            self.song()

    def set(self, at):
        self.at, self.when = float(at or 0), time.monotonic()

    def spot(self):
        at = self.at + (time.monotonic() - self.when if self.now.get("on") else 0)
        return int(max(0, min(at, self.now.get("length") or at)) * 1e6)

    def show(self):
        """SAM stands in the sound menu only while there is a song. Says only what changed."""
        if not self.bus:
            return
        if self.now and not self.owner:
            self.owner = Gio.bus_own_name_on_connection(self.bus, NAME, Gio.BusNameOwnerFlags.REPLACE, None, None)
        elif not self.now and self.owner:
            Gio.bus_unown_name(self.owner)
            self.owner, self.last = 0, {}
            return
        new = {k: self.value(k) for k in ("PlaybackStatus", "Metadata", "Volume", "CanGoNext", "CanGoPrevious", "CanSeek", "CanPlay", "CanPause")}
        said = {k: v for k, v in new.items() if k not in self.last or not v.equal(self.last[k])}
        self.last = new
        if said:
            self.bus.emit_signal(None, PATH, PROPS, "PropertiesChanged", V("(sa{sv}as)", (PLAYER, said, [])))

    def moved(self):
        if self.bus and self.owner:
            self.bus.emit_signal(None, PATH, PLAYER, "Seeked", V("(x)", (self.spot(),)))

    # ---- from the desktop
    def value(self, key):
        n = self.now
        if key == "Metadata":
            if not n:
                return V("a{sv}", {})
            m = {"mpris:trackid": V("o", "/in/imutechz/sam/" + (n["id"].encode().hex() or "0")), "xesam:title": V("s", str(n.get("title") or "")), "xesam:artist": V("as", [str(n.get("by") or "")])}
            if n.get("album"):
                m["xesam:album"] = V("s", str(n["album"]))
            if self.cover[0] == n.get("art") and self.cover[1]:  # a file: many desktops don't fetch pictures themselves
                m["mpris:artUrl"] = V("s", "file://" + self.cover[1])
            elif str(n.get("art") or "").startswith("https://"):
                m["mpris:artUrl"] = V("s", n["art"])
            if n.get("length") and not n.get("live"):
                m["mpris:length"] = V("x", int(n["length"] * 1e6))
            return V("a{sv}", m)
        there = bool(n)
        return {
            "PlaybackStatus": lambda: V("s", "Playing" if n.get("on") else "Paused" if there else "Stopped"), "Volume": lambda: V("d", self.volume), "Position": lambda: V("x", self.spot()),
            "Rate": lambda: V("d", 1.0), "MinimumRate": lambda: V("d", 1.0), "MaximumRate": lambda: V("d", 1.0),
            "CanGoNext": lambda: V("b", there and not n.get("last")), "CanGoPrevious": lambda: V("b", there), "CanPlay": lambda: V("b", there), "CanPause": lambda: V("b", there),
            "CanSeek": lambda: V("b", there and not n.get("live")), "CanControl": lambda: V("b", True),
            "CanQuit": lambda: V("b", False), "CanRaise": lambda: V("b", True), "HasTrackList": lambda: V("b", False), "Identity": lambda: V("s", "SAM Music"), "DesktopEntry": lambda: V("s", "in.imutechz.sam"),
            "SupportedUriSchemes": lambda: V("as", []), "SupportedMimeTypes": lambda: V("as", []),
        }[key]()

    def asked(self, bus, sender, path, face, key):
        return self.value(key)

    def put(self, bus, sender, path, face, key, value):
        if key == "Volume":
            self.volume = max(0.0, min(1.0, value.unpack()))
            self.tell({"do": "volume", "to": round(self.volume * 100)})
        return True

    def called(self, bus, sender, path, face, method, args, answer):
        if method in KEYS:
            self.tell({"do": KEYS[method]})
        elif method == "Seek":
            self.tell({"do": "seek", "to": max(0, self.spot() + args.unpack()[0]) / 1e6})
        elif method == "SetPosition":
            self.tell({"do": "seek", "to": max(0, args.unpack()[1]) / 1e6})
        elif method == "Raise":
            app = Gio.Application.get_default()
            if app:
                app.activate()
        answer.return_value(None)

    # ---- the cover as a file, for the sound menu and the notes
    def picture(self):
        url = str(self.now.get("art") or "")
        if not url.startswith("https://") or self.cover[0] == url:
            return
        self.cover = (url, "")
        folder = Path(GLib.get_user_cache_dir()) / "sam-music" / "covers"
        file = folder / (hashlib.sha1(url.encode()).hexdigest()[:20] + ".jpg")

        def load():
            try:
                if not file.is_file():
                    folder.mkdir(parents=True, exist_ok=True)
                    with urllib.request.urlopen(url, timeout=8) as answer:
                        data = answer.read(3_000_000)
                    new = file.with_suffix(".new")
                    new.write_bytes(data)
                    new.replace(file)
                    for old in sorted(folder.glob("*.jpg"), key=lambda f: f.stat().st_mtime)[:-40]:  # only the last forty stay
                        old.unlink(missing_ok=True)
            except (OSError, ValueError):
                return
            GLib.idle_add(have)

        def have():
            if self.cover[0] == url:
                self.cover = (url, str(file))
                self.show()
                if self.said and self.said == self.now.get("id"):
                    self.song()
            return False
        threading.Thread(target=load, daemon=True).start()

    # ---- the tray
    def there(self, bus, name, owner):
        def done(bus, result):
            try:
                bus.call_finish(result)
                self.tray = True
            except GLib.Error:
                self.tray = False
            self.tell({"do": "tray", "on": self.tray})
        bus.call(WATCHER, "/StatusNotifierWatcher", WATCHER, "RegisterStatusNotifierItem", V("(s)", (self.name,)), None, Gio.DBusCallFlags.NONE, 5000, None, done)

    def away(self, bus, name):
        self.tray = False
        self.tell({"do": "tray", "on": False})

    def line(self):
        n = self.now
        words = " · ".join(filter(None, (str(n.get("title") or ""), str(n.get("by") or "")))) if n else ""
        return words if len(words) < 61 else words[:59].rstrip(" ,&") + "…"

    def lines(self):
        """The menu of the tray: number, words, may be pressed, what it does."""
        n = self.now
        yield 1, self.line() or "Nothing plays yet", False, None
        yield 2, None, True, None
        if n:
            yield 3, "Pause" if n.get("on") else "Play", True, "toggle"
            yield 4, "Next song", not n.get("last"), "next"
            yield 5, "Song before", True, "prev"
            if not n.get("live"):
                yield 6, "Take the heart back" if n.get("liked") else "Love this song", True, "like"
            yield 7, None, True, None
        yield 8, "Open SAM", True, "open"
        if n:
            yield 9, "Small player", True, "mini"
        yield 10, "Quit", True, "quit"

    def looks(self, words, able):
        return {"type": V("s", "separator")} if words is None else {"label": V("s", words.replace("_", "__")), "enabled": V("b", able)}

    def renew(self):
        new = [(i, words, able) for i, words, able, _ in self.lines()]
        if self.bus and new != self.menu_was:
            self.menu_was, self.nth = new, self.nth + 1
            self.bus.emit_signal(None, MENU, LIST, "LayoutUpdated", V("(ui)", (self.nth, 0)))
            self.bus.emit_signal(None, TRAY, ITEM, "NewToolTip", None)

    def sign_asked(self, bus, sender, path, face, key):
        return {"Category": V("s", "ApplicationStatus"), "Id": V("s", "sam-music"), "Title": V("s", "SAM Music"), "Status": V("s", "Active"), "IconName": V("s", SIGN),
                "IconThemePath": V("s", str(Path(__file__).resolve().parent / "tray")), "Menu": V("o", MENU), "ItemIsMenu": V("b", False),
                "ToolTip": V("(sa(iiay)ss)", (SIGN, [], "SAM Music", GLib.markup_escape_text(self.line())))}[key]

    def sign_called(self, bus, sender, path, face, method, args, answer):
        if method == "Activate":
            self.tell({"do": "open"})
        elif method == "SecondaryActivate":
            self.tell({"do": "toggle"})
        elif method == "Scroll" and args.unpack()[0]:
            self.volume = max(0.0, min(1.0, self.volume + (.05 if args.unpack()[0] > 0 else -.05)))
            self.tell({"do": "volume", "to": round(self.volume * 100)})
        answer.return_value(None)

    def menu_asked(self, bus, sender, path, face, key):
        return {"Version": V("u", 3), "TextDirection": V("s", "ltr"), "Status": V("s", "normal"), "IconThemePath": V("as", [])}[key]

    def menu_called(self, bus, sender, path, face, method, args, answer):
        a = args.unpack()
        if method == "GetLayout":
            inside = [V("(ia{sv}av)", (i, self.looks(words, able), [])) for i, words, able, _ in self.lines()] if a[0] == 0 and a[1] != 0 else []
            one = next((self.looks(w, y) for i, w, y, _ in self.lines() if i == a[0]), {"children-display": V("s", "submenu")})
            return answer.return_value(V("(u(ia{sv}av))", (self.nth, (a[0], one, inside))))
        if method == "GetGroupProperties":
            return answer.return_value(V("(a(ia{sv}))", ([(i, self.looks(words, able)) for i, words, able, _ in self.lines() if not a[0] or i in a[0]],)))
        if method == "GetProperty":
            one = next((self.looks(w, y) for i, w, y, _ in self.lines() if i == a[0]), {})
            return answer.return_value(V("(v)", (one.get(a[1], V("s", "")),)))
        if method == "AboutToShow":
            return answer.return_value(V("(b)", (False,)))
        if method == "AboutToShowGroup":
            return answer.return_value(V("(aiai)", ([], [])))
        for i, what in [(a[0], a[1])] if method == "Event" else [(e[0], e[1]) for e in a[0]]:
            do = next((d for n, _, able, d in self.lines() if n == i and able), None)
            if what == "clicked" and do:
                self.tell({"do": do})
        answer.return_value(V("(ai)", ([],)) if method == "EventGroup" else None)

    # ---- notes
    def song(self):
        """The new song with its cover. It goes away by itself and never piles up."""
        n = self.now
        if n:
            self.note(str(n.get("title") or ""), str(n.get("by") or ""), "song", ["prev", "Before", "toggle", "Pause" if n.get("on") else "Play", "next", "Next"], self.cover[1] if self.cover[0] == n.get("art") else "")

    def pressed(self, bus, sender, path, face, signal, args):
        number, key = args.unpack()
        if number == self.notes.get("song") and key in ("prev", "toggle", "next"):
            self.tell({"do": key})
        elif number in self.notes.values():
            place = next(k for k, n in self.notes.items() if n == number)
            self.tell({"do": key} if key in self.keys.get(place, ()) else {"do": "open"})  # "let:4f2a:1", "roomstay": what the note offered

    def gone(self, bus, sender, path, face, signal, args):
        """The desktop or the person took a note away."""
        self.notes = {k: n for k, n in self.notes.items() if n != args.unpack()[0]}

    def front(self, yes):
        """The person looks at SAM: what it had to say is seen. A note that stays is counted by the dock for ever, as a number on SAM's icon."""
        self.here = yes
        if yes:
            self.seen()

    def seen(self):
        for number in self.notes.values():
            self.bus.call("org.freedesktop.Notifications", "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "CloseNotification", V("(u)", (number,)), None, Gio.DBusCallFlags.NONE, 2000, None, None)
        self.notes = {}

    def note(self, title, text, place="", keys=(), pic=""):
        """A note of the desktop. The next one of the same person, or the next song, takes the place of the last."""
        if not self.bus:
            return
        place = place or title
        self.keys[place] = set(keys[::2])

        def there(bus, result):
            try:
                self.notes[place] = bus.call_finish(result).unpack()[0]
                if self.here:
                    self.seen()
            except GLib.Error:
                pass
        hints = {"desktop-entry": V("s", "in.imutechz.sam"), "suppress-sound": V("b", True)}
        if place == "song":
            hints.update({"transient": V("b", True), "category": V("s", "x-gnome.music"), "urgency": V("y", 0)})
        if pic:
            hints["image-path"] = V("s", "file://" + pic)
        self.bus.call("org.freedesktop.Notifications", "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "Notify",
                      V("(susssasa{sv}i)", ("SAM Music", self.notes.get(place, 0), "in.imutechz.sam", title, GLib.markup_escape_text(text), ["default", "Open", *keys], hints, -1)), None, Gio.DBusCallFlags.NONE, 5000, None, there)

    def close(self):
        if self.owner:
            Gio.bus_unown_name(self.owner)
            self.owner = 0
        if self.bus:
            self.seen()
            self.bus.flush_sync(None)
