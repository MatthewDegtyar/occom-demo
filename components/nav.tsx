"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import { GraduationCap, Building2, Layers, BookOpen, Users, ChevronDownIcon } from "lucide-react";

const browseLinks = [
  { href: "/colleges", label: "Colleges", icon: GraduationCap },
  { href: "/schools", label: "Schools", icon: Building2 },
  { href: "/departments", label: "Departments", icon: Layers },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/professors", label: "Professors", icon: Users },
];

export default function NavigationMenuBase() {
  const pathname = usePathname();
  const [browseOpen, setBrowseOpen] = React.useState(false);
  const browseRef = React.useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  // Close on outside click
  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (browseRef.current && !browseRef.current.contains(e.target as Node)) {
        setBrowseOpen(false);
      }
    }
    if (browseOpen) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [browseOpen]);

  // Close on route change
  React.useEffect(() => {
    setBrowseOpen(false);
  }, [pathname]);

  return (
    <NavigationMenu
      viewport={false}
      style={{ zIndex: 9999 }}
      className="fixed top-0 left-0 w-screen z-50 bg-primary p-2"
    >
      <NavigationMenuList className="flex flex-row gap-1 justify-start w-screen ml-8 items-center">
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              href="/"
              className="font-bold tracking-wide text-sm text-primary-foreground px-3 py-1.5"
            >
              OCCOM
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <div className="w-px h-5 bg-white/20 mx-2" />

        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              href="/market"
              className={`text-sm text-primary-foreground/80 hover:text-primary-foreground px-3 py-1.5 rounded-md transition ${
                isActive("/market") ? "bg-white/15 text-primary-foreground" : ""
              }`}
            >
              Market Search
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              href="/professors/search"
              className={`text-sm text-primary-foreground/80 hover:text-primary-foreground px-3 py-1.5 rounded-md transition ${
                isActive("/professors/search")
                  ? "bg-white/15 text-primary-foreground"
                  : ""
              }`}
            >
              Professor Search
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        {/* Click-based Browse dropdown */}
        <div ref={browseRef} className="relative">
          <button
            type="button"
            onClick={() => setBrowseOpen((prev) => !prev)}
            className={`group inline-flex h-9 items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/15 ${
              browseOpen ? "bg-white/15 text-primary-foreground" : "bg-transparent"
            }`}
          >
            Browse
            <ChevronDownIcon
              className={`relative top-[1px] ml-1 size-3 transition duration-300 ${browseOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {browseOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-[220px] rounded-md border bg-popover text-popover-foreground shadow animate-in fade-in-0 zoom-in-95 duration-200">
              <ul className="grid gap-0.5 p-2">
                {browseLinks.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-accent transition"
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
