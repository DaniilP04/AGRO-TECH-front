"use client";

import { useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X } from "lucide-react";

import { Link, Button, Avatar } from "@heroui/react";

import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
} from "@heroui/navbar";

export default function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isLoggedIn = status === "authenticated";

  const navItems = [
    { href: "/", label: "Карта" },
    { href: "/logistics", label: "Поставки", protected: true },
    { href: "/analytics", label: "Аналитика", protected: true },
    { href: "/aiConclusion", label: "ИИ анализ", protected: true },
    { href: "/import", label: "Импорт", protected: true },
  ];

  const visibleNavItems = isLoggedIn ? navItems : [];

  const isActive = (href: string) => pathname === href;

  return (
    <Navbar
      position="sticky"
      maxWidth="full"
      height="90px"
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
      className="sticky top-0 z-50 bg-[#eeeded]/90 backdrop-blur-md shadow-sm"
    >
      {/* Левая часть: бургер + логотип */}
      <NavbarContent justify="start">
        {isLoggedIn && (
          <button
            type="button"
            aria-label={isMenuOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="
              sm:hidden
              inline-flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              text-[#17452d]
              transition-all
              hover:bg-[#d9e1dc]
            "
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        )}

        <NavbarBrand>
          <NextLink href="/" className="flex items-center">
            <img
              src="/images/logo.png"
              alt="AGRO-TECH"
              className="h-16 w-auto object-contain"
            />
          </NextLink>
        </NavbarBrand>
      </NavbarContent>

      {/* Центр: ссылки только для авторизованного */}
      <NavbarContent className="hidden sm:flex gap-2" justify="center">
        {visibleNavItems.map((item) => (
          <NavbarItem key={item.href} isActive={isActive(item.href)}>
            <Link
              as={NextLink}
              href={item.href}
              color={isActive(item.href) ? "primary" : "foreground"}
              className={`px-4 py-2 rounded-full text-base font-medium transition-all ${
                isActive(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-black/70 hover:bg-primary/10 hover:text-primary"
              }`}
            >
              {item.label}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>

      {/* Правая часть: вход / выход */}
      <NavbarContent justify="end" className="hidden sm:flex gap-3">
        {!isLoggedIn ? (
          <NavbarItem>
            <NextLink
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary/10 px-4 font-semibold text-primary transition-all hover:bg-primary/20"
            >
              Войти
            </NextLink>
          </NavbarItem>
        ) : (
          <>
            <NavbarItem>
              <Button
                color="danger"
                variant="light"
                radius="full"
                className="font-semibold"
                onPress={() => signOut({ callbackUrl: "/" })}
              >
                Выйти
              </Button>
            </NavbarItem>

            <NavbarItem>
              <Avatar
                src={session?.user?.image || undefined}
                name={session?.user?.name || "User"}
                className="border-2 border-primary"
              />
            </NavbarItem>
          </>
        )}
      </NavbarContent>

      {/* Мобильное меню только для авторизованного */}
      {isLoggedIn && (
        <NavbarMenu className="items-start pt-8 bg-white/95 backdrop-blur-md">
          {visibleNavItems.map((item) => (
            <NavbarMenuItem key={item.href} isActive={isActive(item.href)}>
              <Link
                as={NextLink}
                href={item.href}
                color={isActive(item.href) ? "primary" : "foreground"}
                className={`w-fit px-4 py-3 rounded-2xl text-lg font-medium ${
                  isActive(item.href)
                    ? "bg-primary/10 text-primary"
                    : "text-black hover:bg-black/5"
                }`}
                onPress={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            </NavbarMenuItem>
          ))}

          <NavbarMenuItem>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                signOut({ callbackUrl: "/" });
              }}
              className="
                px-4
                py-3
                text-left
                text-lg
                font-medium
                text-black
                transition-all
                hover:text-[#17452d]
              "
            >
              Выйти
            </button>
          </NavbarMenuItem>
        </NavbarMenu>
      )}

      {/* Мобильный вход для неавторизованного */}
      {!isLoggedIn && (
        <NavbarContent justify="end" className="sm:hidden">
          <NavbarItem>
            <NextLink
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary/10 px-4 font-semibold text-primary transition-all hover:bg-primary/20"
            >
              Войти
            </NextLink>
          </NavbarItem>
        </NavbarContent>
      )}
    </Navbar>
  );
}