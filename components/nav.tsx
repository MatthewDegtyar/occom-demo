"use client";

import * as React from "react";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  NavigationMenuTrigger,
  NavigationMenuContent,
} from "@/components/ui/navigation-menu";

export default function NavigationMenuBase() {
  return (
    <NavigationMenu
      viewport={false}
      style={{ zIndex: 9999 }}
      className="fixed top-0 left-0 w-screen z-50 backdrop-blur-md bg-white/20 p-2"
    >
      <NavigationMenuList className="flex flex-row gap-4 justify-start w-screen ml-8">
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/" className="font-bold tracking-wide text-sm">
              OCCOM
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/market">Market Search</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href="/professors/search">Professor Search</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger>Browse</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[200px] gap-1 p-2">
              <li>
                <NavigationMenuLink asChild>
                  <Link
                    href="/colleges"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                  >
                    Colleges
                  </Link>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink asChild>
                  <Link
                    href="/schools"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                  >
                    Schools
                  </Link>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink asChild>
                  <Link
                    href="/departments"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                  >
                    Departments
                  </Link>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink asChild>
                  <Link
                    href="/courses"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                  >
                    Courses
                  </Link>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink asChild>
                  <Link
                    href="/professors"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                  >
                    Professors
                  </Link>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
