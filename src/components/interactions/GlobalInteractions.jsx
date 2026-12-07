import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  UserRound,
  BriefcaseBusiness,
  Code2,
  BookOpen,
  Mail,
  Gamepad2,
  Terminal,
  Code,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

const destinations = [
  { label: "Home", path: "/", icon: Home, keywords: "home start" },
  { label: "About", path: "/about", icon: UserRound, keywords: "about profile" },
  { label: "Services", path: "/services", icon: BriefcaseBusiness, keywords: "services work" },
  { label: "Skills", path: "/skills", icon: Code2, keywords: "skills stack technology" },
  { label: "Projects", path: "/projects", icon: Code2, keywords: "projects portfolio" },
  { label: "Blog", path: "/blog", icon: BookOpen, keywords: "blog writing articles" },
  { label: "Contact", path: "/contact", icon: Mail, keywords: "contact email" },
];

const playgroundDestinations = [
  {
    label: "Games Hub",
    path: "/games",
    icon: Gamepad2,
    keywords: "games playground arcade",
  },
  {
    label: "3:00 AM Debug Adventure",
    path: "/games/debug-adventure",
    icon: Terminal,
    keywords: "game adventure debug incident",
  },
  {
    label: "Is It React? Challenge",
    path: "/games/react-quiz",
    icon: Code,
    keywords: "quiz react mern trivia test",
  },
];

export default function GlobalInteractions() {
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const go = useCallback(
    (path) => {
      setPaletteOpen(false);
      navigate(path);
    },
    [navigate],
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      const key = event.key;
      if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
      <DialogContent
        className="overflow-hidden p-0 sm:max-w-lg"
        aria-describedby="command-description"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Quick navigation</DialogTitle>
          <DialogDescription id="command-description">
            Search pages and actions on this portfolio.
          </DialogDescription>
        </DialogHeader>
        <Command>
          <CommandInput placeholder="Where would you like to go?" />
          <CommandList>
            <CommandEmpty>No matching page found.</CommandEmpty>
            <CommandGroup heading="Navigate">
              {destinations.map(({ label, path, icon: Icon, keywords }) => (
                <CommandItem key={path} value={`${label} ${keywords}`} onSelect={() => go(path)}>
                  <Icon className="mr-2 h-4 w-4" />
                  <span>{label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Playground & Games">
              {playgroundDestinations.map(({ label, path, icon: Icon, keywords }) => (
                <CommandItem key={path} value={`${label} ${keywords}`} onSelect={() => go(path)}>
                  <Icon className="mr-2 h-4 w-4" />
                  <span>{label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
