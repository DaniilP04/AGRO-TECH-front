"use client";

import { signOut, useSession } from "next-auth/react";

export default function AuthButton() {
  const { data: session } = useSession();

  if (!session) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">{session.user?.email}</span>
      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="text-sm text-red-600 hover:underline"
      >
        Выйти
      </button>
    </div>
  );
}