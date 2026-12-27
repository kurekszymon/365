import { createFileRoute, notFound } from "@tanstack/react-router";

// Internal page to compare against while building. Development only.
export const Route = createFileRoute("/dev/look")({
	beforeLoad: () => {
		if (!import.meta.env.DEV) throw notFound();
	},
	component: Look,
});

const stages = [
	["stage-enquiry", "Zapytanie", "Julia i Mateusz"],
	["stage-held", "Rezerwacja", "Ola i Bartek"],
	["stage-sent", "Umowa wysłana", "Natalia i Kamil"],
	["stage-signed", "Umowa podpisana", "Kasia i Tomek"],
] as const;

const marks: Record<string, string> = {
	".": "bg-hover",
	e: "stage-enquiry",
	h: "stage-held-mark",
	w: "stage-sent",
	s: "stage-signed",
};

// Sample year: Thursday to Sunday, 26 weeks
const year = [
	"......s.........s.......e.",
	"....s....s..s.h....s......",
	"..s..s.s.ss.sss.sws.s.h.e.",
	".....s....s....s.....w....",
];

const colours = [
	["bg-page border border-line", "page", "tło strony"],
	["bg-surface", "surface", "panele"],
	["bg-hover", "hover", "pod kursorem"],
	["bg-action", "action, chosen", "główny przycisk, wybrane"],
	["bg-ink", "ink", "tekst i nagłówki"],
	["bg-muted", "muted", "dopiski"],
	["bg-overdue", "overdue", "po terminie, brakuje"],
	["bg-edge", "edge", "ramka pola"],
] as const;

const letters = "Zażółć gęślą jaźń, ŁÓDŹ ŚĆĘŃ";

function Look() {
	return (
		<main className="mx-auto grid max-w-5xl gap-14 px-4 py-10">
			<h1 className="text-3xl font-semibold">Wygląd</h1>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Etapy rezerwacji</h2>
				<p className="max-w-prose text-muted">
					Im pewniejszy termin, tym więcej koloru. Jak w papierowym kalendarzu:
					najpierw ołówek, potem długopis.
				</p>
				<div aria-hidden="true" className="grid gap-1">
					{year.map((day) => (
						<div key={day} className="grid grid-cols-26 gap-1">
							{[...day].map((stage, week) => (
								<i
									// biome-ignore lint/suspicious/noArrayIndexKey: fixed sample
									key={week}
									className={`aspect-square rounded-mark ${marks[stage]}`}
								/>
							))}
						</div>
					))}
				</div>
				<ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
					{stages.map(([classes, stage, couple]) => (
						<li key={stage} className="grid gap-1">
							<span
								className={`${classes} rounded-mark px-2 py-1 font-calendar font-medium`}
							>
								{couple}
							</span>
							<span className="text-sm text-muted">{stage}</span>
						</li>
					))}
				</ul>
			</section>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Przyciski i pola</h2>
				<div className="flex flex-wrap items-center gap-3 font-medium">
					<span className="rounded-control bg-action px-4 py-2 text-on-action">
						Zapisz wpłatę
					</span>
					<span className="rounded-control border border-button-edge px-4 py-2">
						Otwórz
					</span>
					<span className="rounded-control border border-button-edge bg-hover px-4 py-2">
						Pod kursorem
					</span>
					<span className="px-1 py-2 text-action">Zmień</span>
					<span className="w-56 rounded-control border border-edge px-3 py-2 font-normal text-muted">
						Klient, telefon lub data
					</span>
				</div>
				<div className="rounded-panel bg-surface p-4">
					<p className="text-sm text-muted">Rachunek</p>
					<p className="text-2xl font-semibold tabular-nums">58 286,25 zł</p>
					<p className="mt-2 border-t border-line pt-2 font-medium text-overdue">
						Brakuje 14 571,56 zł, 23 dni po terminie
					</p>
				</div>
			</section>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Kolory</h2>
				<ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
					{colours.map(([classes, name, use]) => (
						<li key={name} className="flex items-center gap-3">
							<i className={`${classes} size-9 rounded-control`} />
							<span>
								<strong className="block font-semibold">{name}</strong>
								<span className="text-muted">{use}</span>
							</span>
						</li>
					))}
				</ul>
			</section>

			<section className="grid gap-3">
				<h2 className="text-xl font-semibold">Pismo</h2>
				<p className="font-sans text-2xl">
					{letters} <span className="font-semibold">58 286,25 zł</span>
				</p>
				<p className="font-calendar text-2xl font-medium">
					{letters} pt 18 cze
				</p>
				<p className="font-display text-7xl leading-none font-extrabold text-ink">
					Wolne piątki: 23 {letters}
				</p>
			</section>
		</main>
	);
}
