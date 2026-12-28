import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Checkbox,
	SelectField,
	TextArea,
	TextField,
} from "#/components/ui/field";
import { Stepper } from "#/components/ui/stepper";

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
		</main>
	);
}
