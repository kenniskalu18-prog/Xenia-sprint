export type LobbyGame = { id: string; name: string; rule: string; group: "Classic" | "Survival" | "Scoring" | "Teams" | "Twists" | "Solo" };
/** The twenty lobby games. All share one server clock; the rules differ. Keep ids in step with the lobby_* SQL functions. */
export const LOBBY_GAMES: LobbyGame[] = [
  { id: "quick_quiz", name: "Quick Quiz", group: "Classic", rule: "10 questions. Faster correct answers score more." },
  { id: "steady_hand", name: "Steady Hand", group: "Classic", rule: "No speed bonus. Every correct answer is worth the same." },
  { id: "lightning", name: "Lightning", group: "Classic", rule: "15 questions, only 6 seconds each." },
  { id: "sprint", name: "Sprint", group: "Classic", rule: "12 questions, 8 seconds each. Quick but not rushed." },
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

const BASIC = ["Read the question and tap one answer before the bar runs out.", "You cannot change an answer after you tap it."];
/** How each game is played, shown before it starts so nobody is left guessing. */
export const HOW: Record<string, string[]> = {
  quick_quiz: [...BASIC, "10 questions. A correct answer scores 500 to 1000 points, more the faster you are.", "The highest score at the end wins."],
  steady_hand: [...BASIC, "10 questions. Speed does not matter: every correct answer is worth 1000.", "A wrong or missing answer scores nothing."],
  lightning: ["Only 6 seconds for each question, so decide fast.", "15 questions. Faster correct answers score more.", "The highest score wins."],
  sprint: ["Only 8 seconds for each question.", "12 questions. Faster correct answers score more.", "The highest score wins."],
  marathon: ["20 questions with 20 seconds each. Take your time but stay sharp.", "Correct answers score 500 to 1000, more when faster.", "The highest score at the end wins."],
  true_false: ["One answer is shown under each question.", "Tap Right if that answer is correct, or Wrong if it is not.", "10 questions. Faster correct calls score more."],
  fifty_fifty: [...BASIC, "After a few seconds two wrong options disappear, leaving two.", "Answer early for more points, or wait for the help and play safe."],
  sudden_death: ["Answer every question. One wrong answer, or no answer before time runs out, and you are out.", "The game ends as soon as only one player is left, or when everyone is out.", "Score counts for ranking if more than one player finishes."],
  survivor: ["You start with three lives. Each wrong answer or missed question costs one.", "At zero lives you are out. The game ends as soon as one player is left.", "Faster correct answers score more."],
  risk_it: [...BASIC, "A wrong answer takes 400 points away, so only tap when you are fairly sure.", "Your score never drops below zero."],
  streak_surge: [...BASIC, "Each correct answer in a row is worth more: 250, 500, 750, 1000, then 1250.", "A wrong answer resets your streak."],
  first_blood: [...BASIC, "Only the first player to answer correctly scores on each question, 1000 points.", "Everyone else gets nothing for that question, so speed is everything."],
  photo_finish: [...BASIC, "The three fastest correct answers score 1000, 700 and 400. Later correct answers get 100.", "Think quickly but get it right."],
  underdog: [...BASIC, "The further behind you are, the more each correct answer is worth, up to double.", "Everyone has a chance to come back."],
  jackpot: [...BASIC, "Every question scores normally, but the last question is worth triple.", "No game is over until the last question."],
  blind_round: [...BASIC, "No scores and no answer marks appear until the very end.", "Trust yourself. The final results are shown all at once."],
  double_down: [...BASIC, "Once in the game you can double a question before you answer it.", "Doubled and right: twice the points. Doubled and wrong: you lose 300."],
  hot_seat: ["Only one player answers each question, taking turns.", "When it is not your turn you watch. A correct answer scores 1000.", "The highest score at the end wins."],
  team_battle: [...BASIC, "Pick Red or Blue in the lobby. Every player's points add to the team total.", "The team with the most points wins."],
  class_vs_class: [...BASIC, "Each class is a team. Your points count towards your class average.", "The class with the best average wins."],
  school_vs_school: [...BASIC, "Each school is a team. Your points count towards your school average.", "The school with the best average wins."],
  vs_computer: [...BASIC, "You play against the computer, which gets about 7 in 10 right.", "Score more than it does to win. Single player earns no XP, coins or diamonds: it is for practice."],
};
export const howOf = (id: string) => HOW[id] ?? BASIC;
