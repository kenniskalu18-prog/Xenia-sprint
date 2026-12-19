export type LobbyGame = { id: string; name: string; rule: string; group: "Classic" | "Survival" | "Scoring" | "Teams" | "Twists" | "Solo" };
/** The twenty lobby games. All share one server clock; the rules differ. Keep ids in step with the lobby_* SQL functions. */
export const LOBBY_GAMES: LobbyGame[] = [
  { id: "quick_quiz", name: "Quick Quiz", group: "Classic", rule: "10 questions. Faster correct answers score more." },
  { id: "steady_hand", name: "Steady Hand", group: "Classic", rule: "No speed bonus. Every correct answer is worth the same." },
  { id: "lightning", name: "Lightning", group: "Classic", rule: "15 questions, only 6 seconds each." },
  { id: "marathon", name: "Marathon", group: "Classic", rule: "20 questions with 20 seconds each." },
  { id: "true_false", name: "True or False", group: "Classic", rule: "One answer is shown. Is it right or wrong?" },
  { id: "fifty_fifty", name: "Fifty-Fifty", group: "Classic", rule: "After a few seconds, two options are removed." },
  { id: "sudden_death", name: "Sudden Death", group: "Survival", rule: "One wrong answer, or no answer before time runs out, and you are out." },
  { id: "survivor", name: "Survivor", group: "Survival", rule: "You have three lives. Each wrong answer costs one." },
  { id: "risk_it", name: "Risk It", group: "Survival", rule: "A wrong answer takes 400 points away." },
  { id: "streak_surge", name: "Streak Surge", group: "Scoring", rule: "Each correct answer in a row is worth more, up to five times." },
  { id: "first_blood", name: "First Blood", group: "Scoring", rule: "Only the first correct answer on each question scores." },
  { id: "photo_finish", name: "Photo Finish", group: "Scoring", rule: "The three fastest correct answers score 1000, 700 and 400." },
  { id: "underdog", name: "Underdog", group: "Scoring", rule: "The further behind you are, the more each answer is worth." },
  { id: "jackpot", name: "Jackpot", group: "Scoring", rule: "The last question is worth triple." },
  { id: "blind_round", name: "Blind Round", group: "Twists", rule: "No scores or answer marks until the very end." },
  { id: "double_down", name: "Double Down", group: "Twists", rule: "Double one question: win twice the points, or lose 300." },
  { id: "hot_seat", name: "Hot Seat", group: "Twists", rule: "Only one player answers each question, in turn." },
  { id: "vs_computer", name: "Versus Computer", group: "Solo", rule: "Play alone against the computer. It gets about 7 in 10 right. Beat its score to win." },
  { id: "team_battle", name: "Team Battle", group: "Teams", rule: "Players split into Red and Blue. Team totals decide it." },
  { id: "class_vs_class", name: "Class vs Class", group: "Teams", rule: "Each class is a team. The best class average wins." },
  { id: "school_vs_school", name: "School vs School", group: "Teams", rule: "Each school is a team. The best school average wins." },
];
export const gameOf = (id: string) => LOBBY_GAMES.find((g) => g.id === id) ?? LOBBY_GAMES[0];

export const TEAM_GAMES = ["team_battle", "class_vs_class", "school_vs_school"];
/** Games picked by a format, not from the list. */
const FORMAT_GAMES = [...TEAM_GAMES, "vs_computer"];
export const SOLO_GAMES = LOBBY_GAMES.filter((g) => !FORMAT_GAMES.includes(g.id));
