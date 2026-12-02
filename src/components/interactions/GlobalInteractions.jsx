import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  UserRound,
  BriefcaseBusiness,
  Code2,
  BookOpen,
  Mail,
  Sparkles,
  X,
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

const konami = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export default function GlobalInteractions() {
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [developerMode, setDeveloperMode] = useState(false);

  const go = useCallback(
    (path) => {
      setPaletteOpen(false);
      navigate(path);
    },
    [navigate],
  );

  useEffect(() => {
    let sequence = [];
    const onKeyDown = (event) => {
      const key = event.key;
      if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (key === "Escape") {
        setDeveloperMode(false);
        setSecretOpen(false);
      }
      sequence = [...sequence, key.length === 1 ? key.toLowerCase() : key].slice(-konami.length);
      if (sequence.length === konami.length && sequence.every((value, index) => value === konami[index])) {
        sequence = [];
        setDeveloperMode(true);
      }
    };
    const onLogoSecret = () => setSecretOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("rjryt:logo-secret", onLogoSecret);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("rjryt:logo-secret", onLogoSecret);
    };
  }, []);

  return (
    <>
      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <DialogContent className="overflow-hidden p-0 sm:max-w-lg" aria-describedby="command-description">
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
              <CommandGroup heading="A little extra">
                <CommandItem
                  onSelect={() => {
                    setPaletteOpen(false);
                    setSecretOpen(true);
                  }}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  About the person behind the pixels
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>

      <Dialog open={secretOpen} onOpenChange={setSecretOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl border border-primary/20 bg-primary/10">
              <img src="/logo-monocrome.svg" alt="" className="brand-logo h-7 w-7 object-contain" />
            </div>
            <DialogTitle>You found the hidden layer.</DialogTitle>
            <DialogDescription className="leading-relaxed">
              Hey, developer. I’m RJRYT — I enjoy turning ideas into useful, reliable digital experiences.
              Thanks for exploring beyond the surface.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {developerMode && (
        <div className="developer-mode-toast" role="status">
          <span className="developer-mode-dot" />
          Developer mode unlocked
          <span className="text-foreground/50">·</span>
          nice input sequence
          <button
            type="button"
            onClick={() => setDeveloperMode(false)}
            aria-label="Dismiss developer mode"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}
