"use client";

import * as React from "react";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export default function NavigationMenuBase() {
  return (
    <NavigationMenu className="p-2">
      <NavigationMenuList className="flex flex-row gap-4 justify-center">
        {/* Market Search */}
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              href="/"
              className={navigationMenuTriggerStyle()}
            >
              Market Search
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        {/* Professor Search */}
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              href="/prof_search"
              className={navigationMenuTriggerStyle()}
            >
              Professor Search
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
