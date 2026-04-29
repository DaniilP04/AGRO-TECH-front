import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

// Тестовый пользователь (можно вынести в .env)
const TEST_USER = {
  id: "1",
  name: "Управление СХ",
  email: "admin@agro.kz",
  password: "admin123", // в реальном проекте — хеш
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: "Логин", type: "text" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        // Простейшая проверка
        if (
          credentials?.username === TEST_USER.email &&
          credentials?.password === TEST_USER.password
        ) {
          return TEST_USER;
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: "/login", // кастомная страница входа
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
      }
      return session;
    },
  },
});