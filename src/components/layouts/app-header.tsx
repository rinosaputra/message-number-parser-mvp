import { Link, useLocation } from "react-router-dom";
import { LogOutIcon, UserIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useLogout } from "@/features/auth/hooks/use-logout";

const NAV_LINKS: ReadonlyArray<{ to: string; label: string }> = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/parsing/new", label: "New Parsing" },
  { to: "/history", label: "History" },
];

function initialsFromEmail(email: string | null | undefined): string {
  if (!email) {
    return "?";
  }
  const first = email.trim().charAt(0);
  return first ? first.toUpperCase() : "?";
}

function isActive(currentPath: string, to: string): boolean {
  if (to === "/dashboard") {
    return currentPath === "/dashboard";
  }
  return currentPath === to || currentPath.startsWith(`${to}/`);
}

export function AppHeader() {
  const { user } = useAuth();
  const logout = useLogout();
  const location = useLocation();
  const email = user?.email ?? null;
  const initials = initialsFromEmail(email);

  return (
    <header className="bg-background sticky top-0 z-40 w-full border-b">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="text-foreground flex items-center gap-2 text-sm font-semibold"
        >
          <span
            aria-hidden
            className="bg-primary text-primary-foreground flex h-7 w-7 items-center justify-center rounded-md text-xs"
          >
            M
          </span>
          <span className="hidden sm:inline">Message Number Parser</span>
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(location.pathname, link.to);
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "bg-accent text-accent-foreground rounded-md px-3 py-1.5 text-sm font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open user menu"
                className="rounded-full"
              >
                <Avatar size="sm">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-foreground text-xs">Signed in as</span>
                  <span className="text-foreground truncate text-sm font-medium">
                    {email ?? "Unknown user"}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled className="text-muted-foreground">
                <UserIcon />
                Account
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={(event) => {
                  event.preventDefault();
                  void logout();
                }}
              >
                <LogOutIcon />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <nav aria-label="Primary mobile" className="border-t md:hidden">
        <ul className="mx-auto flex w-full max-w-7xl items-center gap-1 overflow-x-auto px-2 py-1.5">
          {NAV_LINKS.map((link) => {
            const active = isActive(location.pathname, link.to);
            return (
              <li key={link.to}>
                <Link
                  to={link.to}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "bg-accent text-accent-foreground rounded-md px-2.5 py-1 text-xs font-medium"
                      : "text-muted-foreground hover:text-foreground rounded-md px-2.5 py-1 text-xs font-medium"
                  }
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
