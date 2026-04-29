import Link from "next/link";

import { Card, CardBody } from "@heroui/card";

export default function LandingPage() {
  const features = [
    {
      title: "Умная карта полей",
      description:
        "Интерактивная карта помогает отслеживать состояние полей, зоны риска, погодные условия и важные аграрные показатели в одном интерфейсе.",
    },
    {
      title: "Анализ и мониторинг поставок",
      description:
        "Система позволяет контролировать поставки продукции: объём, этап доставки, статус выполнения и историю перемещения сельхозтоваров.",
    },
    {
      title: "Аналитика деятельности полей",
      description:
        "Платформа помогает анализировать эффективность использования полей, прогнозировать урожайность и принимать решения на основе данных.",
    },
  ];

  const greenButtonClass =
    "inline-flex h-12 items-center justify-center rounded-full bg-[#d9e1dc] px-8 text-base font-semibold text-[#17452d] shadow-none transition-all hover:bg-[#cbd8d1] hover:text-[#103821]";

  const darkGreenButtonClass =
    "inline-flex h-12 items-center justify-center rounded-full bg-[#17452d] px-8 text-base font-semibold text-white shadow-none transition-all hover:bg-[#103821]";

  const outlineButtonClass =
    "inline-flex h-12 items-center justify-center rounded-full border border-[#17452d] px-8 text-base font-semibold text-[#17452d] transition-all hover:bg-[#cbd8d1]";

  return (
    <main className="bg-[#eeeded]">
      {/* HERO-БЛОК С КАРТИНКОЙ */}
      <section className="relative min-h-[calc(100vh-90px)] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/hero-bg.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-black/45" />
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center">
          <Card className="rounded-[32px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
            <CardBody className="p-10 md:p-14">
              <h1 className="mb-4 text-5xl md:text-7xl font-bold tracking-tight text-white text-center">
                AGRO-TECH
              </h1>

              <p className="mx-auto mb-8 max-w-2xl text-xl md:text-2xl text-white/85">
                Интеллектуальная платформа для управления сельским хозяйством.
                Спутниковый мониторинг, прогноз урожайности и контроль поставок.
              </p>

              <Link href="/login" className={greenButtonClass}>
                Начать
              </Link>
            </CardBody>
          </Card>

          <div className="mt-12 text-white/70 text-sm">
            © 2026 AGRO-TECH. Все права защищены.
          </div>
        </div>
      </section>

      {/* БЛОК ФУНКЦИОНАЛА */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="mt-5 text-4xl md:text-5xl font-bold text-black">
              Всё для контроля агросектора
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-lg text-black/55">
              AGRO-TECH объединяет карту, мониторинг поставок и аналитику в
              единую систему для удобного управления сельскохозяйственными
              процессами.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                className="
                  rounded-[28px]
                  border
                  border-[#d9e1dc]
                  bg-white
                  shadow-sm
                  transition-all
                  hover:-translate-y-1
                  hover:shadow-md
                "
              >
                <CardBody className="p-7">

                  <h3 className="mb-3 text-2xl font-bold text-black">
                    {feature.title}
                  </h3>

                  <p className="text-base leading-7 text-black/60">
                    {feature.description}
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}