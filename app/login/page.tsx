"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Card, CardBody } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
      callbackUrl,
    });

    if (result?.error) {
      setError("Неверный логин или пароль");
      setLoading(false);
      return;
    }

    window.location.href = callbackUrl;
  };

  return (
    <div className="min-h-[calc(100vh-90px)] flex items-center justify-center px-4 py-10 bg-[#eeeded]">
      <Card className="w-full max-w-md rounded-[28px] border border-[#d9e1dc] bg-white shadow-sm">
        <CardBody className="p-7 sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#d9e1dc]">
              <img
                src="/images/logo.png"
                alt="AGRO-TECH"
                className="h-11 w-auto object-contain"
              />
            </div>

            <h1 className="text-3xl font-bold text-black">
              Вход в AGRO-TECH
            </h1>

            <p className="mt-2 text-sm text-black/50">
              Войдите в аккаунт для доступа к панели управления.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-black/80">
                Логин
              </label>

              <Input
                type="text"
                name="username"
                required
                defaultValue="admin@agro.kz"
                placeholder="Введите логин"
                variant="bordered"
                radius="lg"
                classNames={{
                  inputWrapper:
                    "h-13 bg-white border border-[#d9e1dc] shadow-none data-[hover=true]:bg-[#f3f6f4] group-data-[focus=true]:border-[#17452d] group-data-[focus=true]:ring-2 group-data-[focus=true]:ring-[#17452d]/10",
                  input: "text-black placeholder:text-black/35",
                }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-black/80">
                Пароль
              </label>

              <Input
                type="password"
                name="password"
                required
                defaultValue="admin123"
                placeholder="Введите пароль"
                variant="bordered"
                radius="lg"
                classNames={{
                  inputWrapper:
                    "h-13 bg-white border border-[#d9e1dc] shadow-none data-[hover=true]:bg-[#f3f6f4] group-data-[focus=true]:border-[#17452d] group-data-[focus=true]:ring-2 group-data-[focus=true]:ring-[#17452d]/10",
                  input: "text-black placeholder:text-black/35",
                }}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            <Button
              type="submit"
              isLoading={loading}
              isDisabled={loading}
              radius="full"
              className="
                mt-1
                h-12
                w-full
                bg-[#d9e1dc]
                text-base
                font-semibold
                text-[#17452d]
                shadow-none
                transition-all
                hover:bg-[#cbd8d1]
                hover:text-[#103821]
              "
            >
              {loading ? "Вход..." : "Войти"}
            </Button>
          </form>

          <div className="mt-5 rounded-2xl border border-[#d9e1dc] bg-[#eeeded] px-4 py-3 text-center">
            <p className="text-xs text-black/50">Тестовый доступ:</p>
            <p className="mt-1 text-sm font-semibold text-[#17452d]">
              admin@agro.kz / admin123
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}