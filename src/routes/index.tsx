import { createFileRoute } from "@tanstack/react-router";

import { FinalScreen } from "@/components/tournament/FinalScreen";
import { MatchScreen } from "@/components/tournament/MatchScreen";
import { StartScreen } from "@/components/tournament/StartScreen";
import { useTournament } from "@/hooks/use-tournament";

const TITLE = "FC 27 Рулетка — случайные команды для турнира на двоих";
const DESCRIPTION =
  "Генератор случайных команд для серии до 5 побед в EA Sports FC 27: близкие по силе клубы, одна лига, дерби и сборные.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const tournament = useTournament();
  const { series, ready } = tournament;

  return (
    <div className="min-h-dvh bg-background bg-(image:--gradient-pitch) bg-no-repeat">
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
        {!ready ? null : series.phase === "start" ? (
          <StartScreen
            initialNames={series.names}
            initialMode={series.mode}
            onStart={tournament.start}
          />
        ) : series.phase === "match" ? (
          <MatchScreen
            series={series}
            onSpin={tournament.spin}
            onReroll={tournament.reroll}
            onWin={tournament.recordWin}
            onQuit={tournament.reset}
          />
        ) : (
          <FinalScreen series={series} onReset={tournament.reset} />
        )}
      </main>
    </div>
  );
}
