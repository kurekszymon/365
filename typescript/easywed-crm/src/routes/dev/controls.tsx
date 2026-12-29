import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { ChoiceBlock } from "#/components/ui/choice/block";
import { Choices } from "#/components/ui/choice/choices";
import { ChoicePhoto } from "#/components/ui/choice/photo";
import { ChoiceRow } from "#/components/ui/choice/row";
import { ChoiceWord } from "#/components/ui/choice/word";
import { TextArea } from "#/components/ui/field/area";
import { Checkbox } from "#/components/ui/field/checkbox";
import { SelectField } from "#/components/ui/field/select";
import { TextField } from "#/components/ui/field/text";
import { Stepper } from "#/components/ui/stepper";

// Both are in the public domain, see demo/img/CREDITS.md
import eggs from "../../../demo/img/cold8.jpg";
import cutlet from "../../../demo/img/main0.jpg";

const menus = [
	{
		label: "Menu I",
		figure: "405 zł",
		note: "Klasyczne przyjęcie z bufetem zimnym",
		contents: [
			{ name: "Zupa", count: 1 },
			{ name: "Dania główne", count: 5 },
			{ name: "Bufet zimny", count: 7 },
		],
	},
	{
		label: "Menu II",
		figure: "435 zł",
		note: "Więcej dań głównych i deser do wyboru",
		contents: [
			{ name: "Zupa", count: 1 },
			{ name: "Dania główne", count: 6 },
			{ name: "Deser", count: 1 },
			{ name: "Bufet zimny", count: 8 },
		],
	},
	{
		label: "Menu III",
		figure: "485 zł",
		note: "Z przystawką i największym bufetem",
		unavailable: "od 120 gości",
		contents: [
			{ name: "Przystawka", count: 1 },
			{ name: "Zupa", count: 1 },
			{ name: "Dania główne", count: 6 },
			{ name: "Bufet zimny", count: 10 },
		],
	},
];

// Every control in every state. Development only. Add a new control here first.
export const Route = createFileRoute("/dev/controls")({
	beforeLoad: () => {
		if (!import.meta.env.DEV) throw notFound();
	},
	component: Controls,
});

function Controls() {
	const [adults, setAdults] = useState(90);
	const [children, setChildren] = useState(1);
	const [rooms, setRooms] = useState(11);
	const [portions, setPortions] = useState(20);
	const [sent, setSent] = useState<number>();
	const [weekday, setWeekday] = useState("soboty");
	const [day, setDay] = useState("");
	const [tatar, setTatar] = useState(1);
	const [cocktails, setCocktails] = useState(40);

	return (
		<main className="mx-auto grid max-w-5xl gap-14 px-4 py-10">
			<h1 className="text-3xl font-semibold">Kontrolki</h1>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Przyciski</h2>
				<div className="flex flex-wrap gap-3">
					<Button main>Zapisz wpłatę</Button>
					<Button main disabled>
						Zapisz wpłatę, wyłączony
					</Button>
					<Button>Wstecz</Button>
					<Button disabled>Wstecz, wyłączony</Button>
				</div>
			</section>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Pola</h2>
				<div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
					<TextField label="Klient" placeholder="np. Ewa i Jan" />
					<TextField
						label="E-mail"
						type="email"
						help="Na ten adres wyślemy umowę."
					/>
					<TextField
						label="Telefon"
						type="tel"
						defaultValue="555 010"
						help="Zadzwonimy tylko w sprawie tej rezerwacji."
						error="Brakuje cyfr. Numer ma ich dziewięć."
					/>
					<TextField label="Numer umowy" defaultValue="12/2027" disabled />
					<TextField label="Termin" type="date" defaultValue="2027-06-18" />
					<SelectField label="Sala" defaultValue="biala">
						<option value="biala">Sala Biała</option>
						<option value="debowa">Sala Dębowa</option>
					</SelectField>
					<SelectField label="Menu" error="Wybierz menu.">
						<option value="">Nie wybrano</option>
						<option value="2">Menu II</option>
					</SelectField>
					<SelectField label="Sezon" disabled>
						<option>2027</option>
					</SelectField>
					<TextArea label="Notatka" help="Widzi ją tylko obsługa sali." />
					<TextArea
						label="Powód rabatu"
						error="Wpisz, za co jest rabat."
						rows={3}
					/>
					<div>
						<Checkbox label="Poprawiny następnego dnia" defaultChecked />
						<Checkbox label="Własny alkohol" help="Doliczamy korkowe." />
						<Checkbox
							label="Akceptuję regulamin"
							error="Bez tego nie wyślesz zapytania."
						/>
						<Checkbox label="Pokoje dla gości" disabled />
					</div>
				</div>
			</section>

			<section className="grid gap-4">
				<h2 className="text-xl font-semibold">Liczby</h2>
				<div className="grid max-w-2xl divide-y divide-line border-y border-line *:py-3">
					<Stepper
						label="Dorośli"
						help="pełna cena menu"
						value={adults}
						onChange={setAdults}
					/>
					<Stepper
						label="Dzieci 3-5 lat"
						help="50% ceny menu"
						value={children}
						onChange={setChildren}
					/>
					<Stepper
						label="Pokoje dwuosobowe"
						help="Mamy ich 12."
						value={rooms}
						onChange={setRooms}
						max={12}
					/>
					<Stepper
						label="Stoły"
						error="Przy 4 stołach zabraknie 10 miejsc."
						value={4}
						onChange={() => {}}
					/>
					<Stepper
						label="Usługodawcy (zespół, fotograf)"
						value={3}
						onChange={() => {}}
						disabled
					/>
				</div>
				<p>
					Dorośli: <output aria-label="Zapisani dorośli">{adults}</output>
				</p>
				<form
					className="grid max-w-2xl justify-items-start gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						setSent(portions);
					}}
				>
					<Stepper
						className="w-full"
						label="Porcje w formularzu"
						help="Pierwszy Enter zapisuje liczbę, drugi wysyła."
						value={portions}
						onChange={setPortions}
						min={10}
					/>
					<Button type="submit">Wyślij</Button>
					<p>
						Wysłano:{" "}
						<output aria-label="Wysłane porcje">{sent ?? "nic"}</output>
					</p>
				</form>
			</section>

			<section className="grid gap-6">
				<h2 className="text-xl font-semibold">Do wyboru: krótkie słowa</h2>
				<Choices
					legend="Dzień tygodnia"
					legendHidden
					className="flex flex-wrap gap-1"
				>
					{["czwartki", "piątki", "soboty", "niedziele"].map((name) => (
						<ChoiceWord
							key={name}
							name="weekday"
							label={name}
							note={name === "czwartki" && "-10%"}
							checked={weekday === name}
							onChange={() => setWeekday(name)}
						/>
					))}
				</Choices>
				<Choices legend="Co świętujecie?" className="flex flex-wrap gap-1">
					<ChoiceWord name="event" label="Wesele" defaultChecked />
					<ChoiceWord name="event" label="Chrzciny" />
					<ChoiceWord name="event" label="Komunia" />
					<ChoiceWord
						name="event"
						label="Jubileusz"
						unavailable="tylko w tygodniu"
					/>
					<ChoiceWord name="event" label="Impreza firmowa" />
				</Choices>
				<Choices legend="Soboty w maju 2027" className="flex flex-wrap gap-1">
					{["1", "8", "15", "22", "29"].map((number) => (
						<ChoiceWord
							key={number}
							name="day"
							className="font-display text-5xl font-extrabold"
							label={
								<>
									{number}
									<span className="sr-only"> maja</span>
								</>
							}
							unavailable={
								number === "15" || number === "22" ? "zajęte" : undefined
							}
							checked={day === number}
							onChange={() => setDay(number)}
						/>
					))}
				</Choices>
				<p>
					Wybrany dzień: <output aria-label="Wybrany dzień">{day}</output>
				</p>
			</section>

			<section className="grid gap-6">
				<h2 className="text-xl font-semibold">Do wyboru: wiersze</h2>
				<Choices legend="Dodatki">
					<ChoiceRow
						label="Korkowe"
						note="15 zł za osobę, własny alkohol"
						defaultChecked
					/>
					<ChoiceRow
						label="Wiejski stół"
						note="30 zł za osobę, wędliny, smalec, ogórki"
					/>
					<ChoiceRow
						label="Stół z lemoniadami"
						note="25 zł za osobę"
						unavailable="tylko od maja do września"
					/>
					<ChoiceRow
						label="Tatar przygotowany przy gościach"
						note="28 zł za porcję"
						defaultChecked
					>
						<Stepper
							label="Porcje"
							value={tatar}
							onChange={setTatar}
							min={1}
							max={200}
						/>
					</ChoiceRow>
					<ChoiceRow label="Świecący napis" note="od 300 zł" defaultChecked>
						<SelectField label="Napis" defaultValue="love">
							<option value="love">LOVE, 300 zł</option>
							<option value="initials">Inicjały, 450 zł</option>
						</SelectField>
					</ChoiceRow>
					<ChoiceRow
						label="Koktajle"
						note="22 zł za sztukę, najwyżej 60"
						unavailable="barman już zajęty"
						defaultChecked
					>
						<Stepper
							label="Sztuki"
							error="Barman zrobi najwyżej 30."
							value={cocktails}
							onChange={setCocktails}
							max={60}
						/>
					</ChoiceRow>
					<ChoiceRow label="Drewniany stół pary młodej" note="500 zł" />
				</Choices>
				<Choices
					legend="Zupa, dania bez zdjęć"
					className="grid gap-x-3 sm:grid-cols-3"
				>
					<ChoiceRow label="Krem z pieczonej papryki" />
					<ChoiceRow label="Żurek na zakwasie" defaultChecked />
					<ChoiceRow label="Krem ze szparagów" unavailable="tylko w maju" />
				</Choices>
			</section>

			<section className="grid gap-6">
				<h2 className="text-xl font-semibold">Do wyboru: duże bloki</h2>
				<Choices legend="Sala" className="grid gap-3 sm:grid-cols-2">
					<ChoiceBlock
						name="hall"
						label="Sala Belkowa"
						figure="do 130"
						unit="osób"
						unavailable="zajęta tego dnia"
					/>
					<ChoiceBlock
						name="hall"
						label="Sala Biała"
						figure="do 200"
						unit="osób"
						note="Duży parkiet, osobne wejście dla obsługi"
					/>
				</Choices>
				<Choices legend="Menu" className="grid gap-3 sm:grid-cols-3">
					{menus.map((menu) => (
						<ChoiceBlock
							key={menu.label}
							name="menu"
							unit="za osobę"
							defaultChecked={menu.label === "Menu II"}
							{...menu}
						/>
					))}
				</Choices>
			</section>

			<section className="grid gap-6">
				<h2 className="text-xl font-semibold">Do wyboru: zdjęcia</h2>
				<Choices
					legend="Dania ze zdjęciem"
					className="-mx-1 grid grid-cols-2 gap-2 sm:grid-cols-4"
				>
					<ChoicePhoto
						label="Kotlet de volaille"
						photo={cutlet}
						defaultChecked
					/>
					<ChoicePhoto label="Jajka w majonezie" photo={eggs} />
					<ChoicePhoto
						label="Jajka ze szczypiorkiem"
						note="z własnego ogródka"
						photo={eggs}
						unavailable="tylko wiosną"
					/>
				</Choices>
			</section>
		</main>
	);
}
