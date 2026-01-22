"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@radix-ui/react-dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export default function Page() {
  const [value, setValue] = useState("");
  const [s, setS] = useState(0.35);

  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    console.log("print");
    e.preventDefault();
    if (!value.trim()) return;
    router.push(`/professors/search/${value}?s=${s}`);
  }

  return (
    <div className="min-h-[calc(100vh-50px)] flex items-center justify-center bg-linear-to-t from-neutral-100 to-white">
      <form onSubmit={handleSubmit} className="">
        <Card className="min-w-[450px]">
          <CardHeader>
            <CardTitle>Professor Search</CardTitle>
            <CardDescription>Find professors in your niche</CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Search…"
              className="px-4 w-full py-2 bg-neutral-100 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
            />

            <div className="flex flex-col mt-6">
              <Label className="text-xs font-medium text-neutral-600">
                Match Percentage
              </Label>

              <div className="flex items-center gap-3">
                <Input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={s}
                  onChange={(e) => setS(parseFloat(e.target.value))}
                  className="w-full"
                />

                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={Math.round(s * 100)}
                    onChange={(e) => {
                      const percent = parseFloat(e.target.value) || 0;
                      setS(Math.min(1, Math.max(0, percent / 100)));
                    }}
                    className="w-20 px-2 py-1 pr-6 rounded-md border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">
                    %
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
          <Separator className="" />
          <CardFooter className="">
            <Button type="submit" className="w-full">
              Search
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
