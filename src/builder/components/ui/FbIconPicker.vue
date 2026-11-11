<template>
  <div class="fb-iconpicker">
    <button type="button" class="fb-iconpicker__trigger" @click="open = !open">
      <span class="fb-iconpicker__current">
        <i v-if="modelValue" :class="['ti', modelValue]" aria-hidden="true"></i>
        <i v-else class="ti ti-mood-empty fb-iconpicker__placeholder" aria-hidden="true"></i>
      </span>
      <span class="fb-iconpicker__label">{{ modelValue ? t('icon_change') : t('icon_choose') }}</span>
      <i class="ti ti-chevron-down" aria-hidden="true"></i>
    </button>

    <template v-if="open">
      <div class="fb-iconpicker__backdrop" @click="open = false"></div>
      <div class="fb-iconpicker__panel">
        <input
          v-model="query"
          type="text"
          class="fb-iconpicker__search"
          :placeholder="t('icon_search')"
        />

        <div class="fb-iconpicker__scroll">
          <button
            v-if="!query"
            type="button"
            class="fb-iconpicker__none"
            @click="pick('')"
          >
            <i class="ti ti-ban" aria-hidden="true"></i>{{ t('icon_none') }}
          </button>

          <div v-for="group in filtered" :key="group.label.en" class="fb-iconpicker__group">
            <span class="fb-iconpicker__group-label">{{ isDe ? group.label.de : group.label.en }}</span>
            <div class="fb-iconpicker__grid">
              <button
                v-for="icon in group.icons"
                :key="icon.name"
                type="button"
                class="fb-iconpicker__item"
                :class="{ 'is-active': modelValue === `ti-${icon.name}` }"
                :title="isDe ? icon.title.de : icon.title.en"
                :aria-label="isDe ? icon.title.de : icon.title.en"
                @click="pick(`ti-${icon.name}`)"
              >
                <i :class="['ti', `ti-${icon.name}`]" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <p v-if="query && !hasResults" class="fb-iconpicker__empty">{{ t('icon_no_matches') }}</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { t, locale } from '../../i18n'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()

const open = ref(false)
const query = ref('')

const isDe = String(locale).toLowerCase().startsWith('de')

interface Localized {
  en: string
  de: string
}

interface IconDef {
  name: string
  title: Localized
  tags: string
}

interface IconGroup {
  label: Localized
  icons: IconDef[]
}

const GROUPS: IconGroup[] = [
  {
    label: { en: 'General', de: 'Allgemein' },
    icons: [
      { name: 'check', title: { en: 'Check', de: 'Haken' }, tags: 'ja ok bestätigen yes confirm done' },
      { name: 'x', title: { en: 'Cross', de: 'Kreuz' }, tags: 'nein ablehnen no reject close' },
      { name: 'star', title: { en: 'Star', de: 'Stern' }, tags: 'favorit bewertung favorite rating' },
      { name: 'heart', title: { en: 'Heart', de: 'Herz' }, tags: 'liebe favorit love favorite' },
      { name: 'thumb-up', title: { en: 'Thumbs up', de: 'Daumen hoch' }, tags: 'gut ja like good yes' },
      { name: 'flag', title: { en: 'Flag', de: 'Flagge' }, tags: 'ziel markierung goal marker' },
      { name: 'target', title: { en: 'Target', de: 'Zielscheibe' }, tags: 'ziel fokus goal focus aim' },
      { name: 'rocket', title: { en: 'Rocket', de: 'Rakete' }, tags: 'start wachstum launch growth' },
      { name: 'trophy', title: { en: 'Trophy', de: 'Pokal' }, tags: 'gewinn erfolg win success award' },
      { name: 'crown', title: { en: 'Crown', de: 'Krone' }, tags: 'premium best könig king' },
      { name: 'diamond', title: { en: 'Diamond', de: 'Diamant' }, tags: 'premium wert value luxury' },
      { name: 'bulb', title: { en: 'Light bulb', de: 'Glühbirne' }, tags: 'idee tipp idea tip light' },
      { name: 'bolt', title: { en: 'Bolt', de: 'Blitz' }, tags: 'schnell energie strom fast energy power' },
      { name: 'info-circle', title: { en: 'Info', de: 'Info' }, tags: 'hinweis note hint' },
      { name: 'alert-triangle', title: { en: 'Warning', de: 'Warnung' }, tags: 'achtung caution alert' },
      { name: 'shield-check', title: { en: 'Shield', de: 'Schild' }, tags: 'sicherheit schutz dsgvo security protection gdpr' },
      { name: 'lock', title: { en: 'Lock', de: 'Schloss' }, tags: 'sicherheit schutz privat verschlüsselt dsgvo security private encrypted gdpr' },
      { name: 'lock-check', title: { en: 'Lock verified', de: 'Schloss bestätigt' }, tags: 'sicherheit geprüft ssl verschlüsselt security verified encrypted' },
    ],
  },
  {
    label: { en: 'People', de: 'Personen' },
    icons: [
      { name: 'user', title: { en: 'Person', de: 'Person' }, tags: 'einzeln mensch single human' },
      { name: 'users', title: { en: 'People', de: 'Personen' }, tags: 'gruppe team mehrere group multiple' },
      { name: 'user-check', title: { en: 'Person verified', de: 'Person bestätigt' }, tags: 'bewerber kandidat applicant candidate' },
      { name: 'friends', title: { en: 'Two people', de: 'Zwei Personen' }, tags: 'paar familie couple family' },
    ],
  },
  {
    label: { en: 'Work & Business', de: 'Arbeit & Business' },
    icons: [
      { name: 'briefcase', title: { en: 'Briefcase', de: 'Aktentasche' }, tags: 'job beruf arbeit work career' },
      { name: 'building', title: { en: 'Building', de: 'Gebäude' }, tags: 'firma büro company office' },
      { name: 'building-skyscraper', title: { en: 'Skyscraper', de: 'Hochhaus' }, tags: 'konzern stadt corporation city' },
      { name: 'building-store', title: { en: 'Store', de: 'Laden' }, tags: 'geschäft shop retail' },
      { name: 'building-factory-2', title: { en: 'Factory', de: 'Fabrik' }, tags: 'industrie produktion industry production' },
      { name: 'tools', title: { en: 'Tools', de: 'Werkzeug' }, tags: 'handwerk service craft repair' },
      { name: 'hammer', title: { en: 'Hammer', de: 'Hammer' }, tags: 'handwerk bau craft construction' },
      { name: 'settings', title: { en: 'Gear', de: 'Zahnrad' }, tags: 'technik einstellungen tech gear' },
      { name: 'certificate', title: { en: 'Certificate', de: 'Zertifikat' }, tags: 'qualifikation abschluss qualification degree' },
      { name: 'school', title: { en: 'Education', de: 'Ausbildung' }, tags: 'schule studium lernen school study learning' },
      { name: 'book', title: { en: 'Book', de: 'Buch' }, tags: 'wissen lesen knowledge reading' },
      { name: 'chart-line', title: { en: 'Chart', de: 'Diagramm' }, tags: 'wachstum statistik umsatz growth statistics revenue' },
    ],
  },
  {
    label: { en: 'Home & Real Estate', de: 'Zuhause & Immobilien' },
    icons: [
      { name: 'home', title: { en: 'House', de: 'Haus' }, tags: 'zuhause immobilie wohnen house property living' },
      { name: 'door', title: { en: 'Door', de: 'Tür' }, tags: 'eingang wohnung entrance apartment' },
      { name: 'key', title: { en: 'Key', de: 'Schlüssel' }, tags: 'eigentum miete ownership rent' },
      { name: 'sofa', title: { en: 'Sofa', de: 'Sofa' }, tags: 'wohnzimmer möbel living room furniture' },
      { name: 'bed', title: { en: 'Bed', de: 'Bett' }, tags: 'schlafzimmer bedroom' },
      { name: 'armchair', title: { en: 'Armchair', de: 'Sessel' }, tags: 'möbel einrichtung furniture interior' },
    ],
  },
  {
    label: { en: 'Transport & Travel', de: 'Transport & Reise' },
    icons: [
      { name: 'car', title: { en: 'Car', de: 'Auto' }, tags: 'pkw fahrzeug vehicle' },
      { name: 'truck', title: { en: 'Truck', de: 'LKW' }, tags: 'transport umzug moving lorry' },
      { name: 'truck-delivery', title: { en: 'Delivery van', de: 'Lieferwagen' }, tags: 'lieferung versand delivery shipping' },
      { name: 'bike', title: { en: 'Bicycle', de: 'Fahrrad' }, tags: 'rad cycling' },
      { name: 'bus', title: { en: 'Bus', de: 'Bus' }, tags: 'öpnv transit' },
      { name: 'train', title: { en: 'Train', de: 'Zug' }, tags: 'bahn railway' },
      { name: 'plane', title: { en: 'Plane', de: 'Flugzeug' }, tags: 'reise urlaub travel vacation flight' },
      { name: 'map-pin', title: { en: 'Location', de: 'Standort' }, tags: 'ort adresse karte place address map' },
      { name: 'world', title: { en: 'Globe', de: 'Globus' }, tags: 'welt international world global' },
    ],
  },
  {
    label: { en: 'Finance', de: 'Finanzen' },
    icons: [
      { name: 'currency-euro', title: { en: 'Euro', de: 'Euro' }, tags: 'geld preis kosten money price cost' },
      { name: 'coin', title: { en: 'Coin', de: 'Münze' }, tags: 'geld sparen money saving' },
      { name: 'credit-card', title: { en: 'Credit card', de: 'Kreditkarte' }, tags: 'zahlung payment' },
      { name: 'wallet', title: { en: 'Wallet', de: 'Geldbörse' }, tags: 'budget money' },
      { name: 'receipt', title: { en: 'Receipt', de: 'Beleg' }, tags: 'rechnung quittung invoice' },
      { name: 'pig-money', title: { en: 'Piggy bank', de: 'Sparschwein' }, tags: 'sparen saving' },
    ],
  },
  {
    label: { en: 'Communication & Time', de: 'Kommunikation & Zeit' },
    icons: [
      { name: 'phone', title: { en: 'Phone', de: 'Telefon' }, tags: 'anruf kontakt call contact' },
      { name: 'mail', title: { en: 'Email', de: 'E-Mail' }, tags: 'nachricht kontakt message contact' },
      { name: 'message-circle', title: { en: 'Chat', de: 'Chat' }, tags: 'nachricht message' },
      { name: 'send', title: { en: 'Send', de: 'Senden' }, tags: 'absenden pfeil submit arrow' },
      { name: 'clock', title: { en: 'Clock', de: 'Uhr' }, tags: 'zeit dauer time duration' },
      { name: 'calendar', title: { en: 'Calendar', de: 'Kalender' }, tags: 'datum termin date appointment' },
      { name: 'calendar-event', title: { en: 'Appointment', de: 'Termin' }, tags: 'datum buchung date booking' },
      { name: 'hourglass', title: { en: 'Hourglass', de: 'Sanduhr' }, tags: 'warten dauer waiting duration' },
    ],
  },
  {
    label: { en: 'Food & Hospitality', de: 'Gastro' },
    icons: [
      { name: 'chef-hat', title: { en: 'Chef hat', de: 'Kochmütze' }, tags: 'koch küche restaurant cook kitchen' },
      { name: 'tools-kitchen-2', title: { en: 'Cutlery', de: 'Besteck' }, tags: 'essen restaurant küche food kitchen' },
      { name: 'coffee', title: { en: 'Coffee', de: 'Kaffee' }, tags: 'café getränk tasse drink cup' },
      { name: 'cup', title: { en: 'Cup', de: 'Becher' }, tags: 'getränk tee drink tea' },
      { name: 'beer', title: { en: 'Beer', de: 'Bier' }, tags: 'getränk bar kneipe drink pub' },
      { name: 'glass-cocktail', title: { en: 'Cocktail', de: 'Cocktail' }, tags: 'bar getränk drink' },
      { name: 'bottle', title: { en: 'Bottle', de: 'Flasche' }, tags: 'getränk wein drink wine' },
      { name: 'pizza', title: { en: 'Pizza', de: 'Pizza' }, tags: 'essen italienisch food italian' },
      { name: 'burger', title: { en: 'Burger', de: 'Burger' }, tags: 'essen fastfood food' },
      { name: 'meat', title: { en: 'Meat', de: 'Fleisch' }, tags: 'essen grill food bbq' },
      { name: 'fish', title: { en: 'Fish', de: 'Fisch' }, tags: 'essen meer food sea' },
      { name: 'salad', title: { en: 'Salad', de: 'Salat' }, tags: 'essen vegetarisch gesund food vegetarian healthy' },
      { name: 'bread', title: { en: 'Bread', de: 'Brot' }, tags: 'bäcker backen bakery baking' },
      { name: 'cake', title: { en: 'Cake', de: 'Torte' }, tags: 'kuchen bäcker süß bakery sweet' },
      { name: 'ice-cream', title: { en: 'Ice cream', de: 'Eis' }, tags: 'süß dessert sweet' },
      { name: 'egg', title: { en: 'Egg', de: 'Ei' }, tags: 'frühstück breakfast' },
      { name: 'apple', title: { en: 'Apple', de: 'Apfel' }, tags: 'obst gesund fruit healthy' },
      { name: 'grill-fork', title: { en: 'Grill fork', de: 'Grillgabel' }, tags: 'grill bbq barbecue' },
    ],
  },
  {
    label: { en: 'Beauty & Wellness', de: 'Beauty & Wellness' },
    icons: [
      { name: 'scissors', title: { en: 'Scissors', de: 'Schere' }, tags: 'friseur haare schneiden hairdresser hair cut' },
      { name: 'razor', title: { en: 'Razor', de: 'Rasierer' }, tags: 'barbier rasur barber shave' },
      { name: 'spray', title: { en: 'Spray', de: 'Spray' }, tags: 'styling kosmetik cosmetics' },
      { name: 'perfume', title: { en: 'Perfume', de: 'Parfüm' }, tags: 'duft kosmetik fragrance cosmetics' },
      { name: 'sparkles', title: { en: 'Sparkles', de: 'Funkeln' }, tags: 'glanz beauty neu shine new' },
      { name: 'wand', title: { en: 'Magic wand', de: 'Zauberstab' }, tags: 'styling verwandlung makeover magic' },
      { name: 'flower', title: { en: 'Flower', de: 'Blume' }, tags: 'natur spa deko nature decoration' },
      { name: 'massage', title: { en: 'Massage', de: 'Massage' }, tags: 'wellness spa entspannung relaxation' },
      { name: 'bath', title: { en: 'Bathtub', de: 'Badewanne' }, tags: 'spa wellness bad bathroom' },
    ],
  },
  {
    label: { en: 'Fitness & Sports', de: 'Fitness & Sport' },
    icons: [
      { name: 'barbell', title: { en: 'Barbell', de: 'Hantel' }, tags: 'gym kraft training strength workout' },
      { name: 'run', title: { en: 'Running', de: 'Laufen' }, tags: 'joggen cardio jogging' },
      { name: 'swimming', title: { en: 'Swimming', de: 'Schwimmen' }, tags: 'pool wasser water' },
      { name: 'yoga', title: { en: 'Yoga', de: 'Yoga' }, tags: 'entspannung dehnen relaxation stretching' },
      { name: 'stretching', title: { en: 'Stretching', de: 'Dehnen' }, tags: 'mobility aufwärmen warmup' },
      { name: 'treadmill', title: { en: 'Treadmill', de: 'Laufband' }, tags: 'gym cardio' },
      { name: 'jump-rope', title: { en: 'Jump rope', de: 'Springseil' }, tags: 'cardio training' },
      { name: 'heartbeat', title: { en: 'Heart rate', de: 'Herzfrequenz' }, tags: 'puls cardio gesundheit pulse health' },
      { name: 'shoe', title: { en: 'Running shoe', de: 'Sportschuh' }, tags: 'laufen sneaker running' },
      { name: 'karate', title: { en: 'Martial arts', de: 'Kampfsport' }, tags: 'karate selbstverteidigung self-defense' },
      { name: 'ball-football', title: { en: 'Football', de: 'Fußball' }, tags: 'sport verein soccer club' },
      { name: 'ball-basketball', title: { en: 'Basketball', de: 'Basketball' }, tags: 'sport' },
      { name: 'ball-tennis', title: { en: 'Tennis', de: 'Tennis' }, tags: 'sport' },
      { name: 'trekking', title: { en: 'Hiking', de: 'Wandern' }, tags: 'outdoor berge mountains' },
      { name: 'mountain', title: { en: 'Mountain', de: 'Berg' }, tags: 'outdoor gipfel summit' },
    ],
  },
  {
    label: { en: 'Animals & Pets', de: 'Tiere & Haustiere' },
    icons: [
      { name: 'dog', title: { en: 'Dog', de: 'Hund' }, tags: 'haustier tierarzt pet vet' },
      { name: 'cat', title: { en: 'Cat', de: 'Katze' }, tags: 'haustier tierarzt pet vet' },
      { name: 'paw', title: { en: 'Paw', de: 'Pfote' }, tags: 'haustier tier pet animal' },
      { name: 'horse', title: { en: 'Horse', de: 'Pferd' }, tags: 'reiten stall riding stable' },
      { name: 'pig', title: { en: 'Pig', de: 'Schwein' }, tags: 'bauernhof farm' },
      { name: 'butterfly', title: { en: 'Butterfly', de: 'Schmetterling' }, tags: 'natur insekt nature insect' },
      { name: 'bug', title: { en: 'Bug', de: 'Käfer' }, tags: 'insekt schädling insect pest' },
      { name: 'feather', title: { en: 'Feather', de: 'Feder' }, tags: 'vogel leicht bird light' },
    ],
  },
  {
    label: { en: 'Garden & Farming', de: 'Garten & Landwirtschaft' },
    icons: [
      { name: 'plant', title: { en: 'Plant', de: 'Pflanze' }, tags: 'garten grün garden green' },
      { name: 'plant-2', title: { en: 'Seedling', de: 'Setzling' }, tags: 'garten wachsen garden growing' },
      { name: 'tree', title: { en: 'Tree', de: 'Baum' }, tags: 'garten natur garden nature' },
      { name: 'trees', title: { en: 'Forest', de: 'Wald' }, tags: 'natur forst nature forestry' },
      { name: 'seedling', title: { en: 'Sowing', de: 'Aussaat' }, tags: 'garten samen garden seeds seeding' },
      { name: 'shovel', title: { en: 'Shovel', de: 'Schaufel' }, tags: 'garten graben garden digging' },
      { name: 'tractor', title: { en: 'Tractor', de: 'Traktor' }, tags: 'landwirtschaft bauernhof agriculture farm' },
      { name: 'carrot', title: { en: 'Carrot', de: 'Karotte' }, tags: 'gemüse ernte vegetables harvest' },
      { name: 'mushroom', title: { en: 'Mushroom', de: 'Pilz' }, tags: 'wald ernte forest harvest' },
    ],
  },
  {
    label: { en: 'Legal & Administration', de: 'Recht & Verwaltung' },
    icons: [
      { name: 'scale', title: { en: 'Scales', de: 'Waage' }, tags: 'recht anwalt justiz law lawyer justice' },
      { name: 'gavel', title: { en: 'Gavel', de: 'Richterhammer' }, tags: 'recht gericht urteil law court verdict' },
      { name: 'section-sign', title: { en: 'Section sign', de: 'Paragraf' }, tags: 'recht gesetz law paragraph' },
      { name: 'license', title: { en: 'License', de: 'Lizenz' }, tags: 'urkunde dokument deed document' },
      { name: 'rubber-stamp', title: { en: 'Stamp', de: 'Stempel' }, tags: 'amt behörde genehmigung office authority approval' },
      { name: 'signature', title: { en: 'Signature', de: 'Unterschrift' }, tags: 'vertrag unterschreiben contract sign' },
      { name: 'file-text', title: { en: 'Document', de: 'Dokument' }, tags: 'vertrag papier contract paper' },
      { name: 'clipboard-check', title: { en: 'Checklist', de: 'Checkliste' }, tags: 'prüfung abnahme inspection approval' },
    ],
  },
  {
    label: { en: 'Auto Service', de: 'Auto-Service' },
    icons: [
      { name: 'engine', title: { en: 'Engine', de: 'Motor' }, tags: 'werkstatt reparatur garage repair' },
      { name: 'battery-automotive', title: { en: 'Car battery', de: 'Autobatterie' }, tags: 'werkstatt strom garage power' },
      { name: 'gauge', title: { en: 'Gauge', de: 'Tacho' }, tags: 'geschwindigkeit leistung speed performance' },
      { name: 'steering-wheel', title: { en: 'Steering wheel', de: 'Lenkrad' }, tags: 'fahren auto driving car' },
      { name: 'manual-gearbox', title: { en: 'Gearbox', de: 'Schaltung' }, tags: 'getriebe transmission' },
      { name: 'car-garage', title: { en: 'Garage', de: 'Garage' }, tags: 'werkstatt workshop' },
      { name: 'gas-station', title: { en: 'Gas station', de: 'Tankstelle' }, tags: 'tanken benzin fuel petrol' },
      { name: 'car-crash', title: { en: 'Accident', de: 'Unfall' }, tags: 'schaden versicherung damage insurance' },
    ],
  },
  {
    label: { en: 'Construction & Renovation', de: 'Bau & Renovierung' },
    icons: [
      { name: 'wall', title: { en: 'Wall', de: 'Wand' }, tags: 'mauer bau masonry construction' },
      { name: 'paint', title: { en: 'Paint roller', de: 'Farbrolle' }, tags: 'maler streichen painter painting' },
      { name: 'brush', title: { en: 'Brush', de: 'Pinsel' }, tags: 'maler streichen painter painting' },
      { name: 'ruler', title: { en: 'Ruler', de: 'Lineal' }, tags: 'messen planung measuring planning' },
      { name: 'ladder', title: { en: 'Ladder', de: 'Leiter' }, tags: 'bau höhe construction height' },
      { name: 'helmet', title: { en: 'Hard hat', de: 'Bauhelm' }, tags: 'sicherheit baustelle safety construction site' },
      { name: 'crane', title: { en: 'Crane', de: 'Kran' }, tags: 'baustelle heben construction lifting' },
      { name: 'backhoe', title: { en: 'Excavator', de: 'Bagger' }, tags: 'baustelle erdarbeiten construction earthworks' },
      { name: 'bulldozer', title: { en: 'Bulldozer', de: 'Planierraupe' }, tags: 'baustelle construction site' },
    ],
  },
  {
    label: { en: 'IT & Digital', de: 'IT & Digital' },
    icons: [
      { name: 'code', title: { en: 'Code', de: 'Code' }, tags: 'programmieren entwicklung programming development' },
      { name: 'terminal-2', title: { en: 'Terminal', de: 'Terminal' }, tags: 'konsole entwicklung console development' },
      { name: 'browser', title: { en: 'Browser', de: 'Browser' }, tags: 'website internet web' },
      { name: 'device-desktop', title: { en: 'Desktop PC', de: 'Desktop-PC' }, tags: 'computer arbeitsplatz workstation' },
      { name: 'cloud', title: { en: 'Cloud', de: 'Cloud' }, tags: 'speicher online storage' },
      { name: 'server', title: { en: 'Server', de: 'Server' }, tags: 'hosting infrastruktur infrastructure' },
      { name: 'database', title: { en: 'Database', de: 'Datenbank' }, tags: 'daten speicher data storage' },
      { name: 'cpu', title: { en: 'CPU', de: 'Prozessor' }, tags: 'hardware chip processor' },
      { name: 'robot', title: { en: 'Robot', de: 'Roboter' }, tags: 'ki automatisierung ai automation' },
      { name: 'wifi', title: { en: 'Wi-Fi', de: 'WLAN' }, tags: 'internet verbindung connection wireless' },
    ],
  },
  {
    label: { en: 'Media & Creative', de: 'Medien & Kreativ' },
    icons: [
      { name: 'palette', title: { en: 'Palette', de: 'Farbpalette' }, tags: 'design kunst art colors' },
      { name: 'pencil', title: { en: 'Pencil', de: 'Bleistift' }, tags: 'zeichnen bearbeiten drawing editing' },
      { name: 'ballpen', title: { en: 'Ballpoint pen', de: 'Kugelschreiber' }, tags: 'schreiben text writing' },
      { name: 'photo', title: { en: 'Photo', de: 'Foto' }, tags: 'bild fotografie image photography' },
      { name: 'video', title: { en: 'Video', de: 'Video' }, tags: 'film aufnahme recording' },
      { name: 'movie', title: { en: 'Movie', de: 'Film' }, tags: 'kino video cinema' },
      { name: 'microphone', title: { en: 'Microphone', de: 'Mikrofon' }, tags: 'podcast aufnahme sprechen recording speaking' },
    ],
  },
  {
    label: { en: 'Weather & Energy', de: 'Wetter & Energie' },
    icons: [
      { name: 'cloud-rain', title: { en: 'Rain', de: 'Regen' }, tags: 'wetter weather' },
      { name: 'snowflake', title: { en: 'Snowflake', de: 'Schneeflocke' }, tags: 'winter kälte klima cold climate' },
      { name: 'wind', title: { en: 'Wind', de: 'Wind' }, tags: 'wetter luft weather air' },
      { name: 'temperature', title: { en: 'Thermometer', de: 'Thermometer' }, tags: 'heizung klima temperatur heating climate temperature' },
      { name: 'flame', title: { en: 'Flame', de: 'Flamme' }, tags: 'heizung gas feuer heating fire' },
      { name: 'windmill', title: { en: 'Wind turbine', de: 'Windrad' }, tags: 'energie ökostrom energy renewable' },
      { name: 'solar-panel', title: { en: 'Solar panel', de: 'Solaranlage' }, tags: 'energie photovoltaik strom energy solar power' },
      { name: 'battery', title: { en: 'Battery', de: 'Batterie' }, tags: 'speicher energie storage energy' },
      { name: 'recycle', title: { en: 'Recycling', de: 'Recycling' }, tags: 'nachhaltig umwelt sustainable environment' },
    ],
  },
  {
    label: { en: 'Family & Kids', de: 'Familie & Kinder' },
    icons: [
      { name: 'baby-carriage', title: { en: 'Stroller', de: 'Kinderwagen' }, tags: 'baby familie family' },
      { name: 'balloon', title: { en: 'Balloon', de: 'Ballon' }, tags: 'party kinder geburtstag kids birthday' },
      { name: 'horse-toy', title: { en: 'Rocking horse', de: 'Schaukelpferd' }, tags: 'spielzeug kinder toy kids' },
      { name: 'lego', title: { en: 'Building block', de: 'Baustein' }, tags: 'spielzeug kinder toy kids' },
      { name: 'puzzle', title: { en: 'Puzzle', de: 'Puzzle' }, tags: 'spiel lösung game solution' },
      { name: 'backpack', title: { en: 'School bag', de: 'Schulranzen' }, tags: 'schule kinder school kids' },
      { name: 'confetti', title: { en: 'Confetti', de: 'Konfetti' }, tags: 'party feier celebration' },
    ],
  },
  {
    label: { en: 'Travel & Hotel', de: 'Reisen & Hotel' },
    icons: [
      { name: 'luggage', title: { en: 'Suitcase', de: 'Koffer' }, tags: 'reise urlaub gepäck travel vacation baggage' },
      { name: 'beach', title: { en: 'Beach', de: 'Strand' }, tags: 'urlaub meer sommer vacation sea summer' },
      { name: 'tent', title: { en: 'Tent', de: 'Zelt' }, tags: 'camping outdoor' },
      { name: 'camper', title: { en: 'Camper van', de: 'Wohnmobil' }, tags: 'camping reise travel rv' },
      { name: 'map', title: { en: 'Map', de: 'Karte' }, tags: 'navigation reise travel' },
      { name: 'compass', title: { en: 'Compass', de: 'Kompass' }, tags: 'richtung navigation direction' },
      { name: 'ticket', title: { en: 'Ticket', de: 'Ticket' }, tags: 'eintritt reise admission travel' },
    ],
  },
  {
    label: { en: 'E-Commerce', de: 'E-Commerce' },
    icons: [
      { name: 'discount', title: { en: 'Discount', de: 'Rabatt' }, tags: 'angebot prozent sale offer percent' },
      { name: 'percentage', title: { en: 'Percent', de: 'Prozent' }, tags: 'rabatt anteil discount share' },
      { name: 'tag', title: { en: 'Price tag', de: 'Preisschild' }, tags: 'preis etikett price label' },
      { name: 'gift-card', title: { en: 'Gift card', de: 'Gutschein' }, tags: 'geschenk karte voucher coupon' },
      { name: 'barcode', title: { en: 'Barcode', de: 'Barcode' }, tags: 'produkt scan product' },
      { name: 'shopping-bag', title: { en: 'Shopping bag', de: 'Einkaufstasche' }, tags: 'shop kaufen buy' },
      { name: 'package-import', title: { en: 'Goods receipt', de: 'Wareneingang' }, tags: 'lieferung lager delivery warehouse' },
      { name: 'truck-return', title: { en: 'Return', de: 'Retoure' }, tags: 'rücksendung umtausch return exchange' },
    ],
  },
  {
    label: { en: 'Gestures & Hands', de: 'Gesten & Hände' },
    icons: [
      { name: 'hand-stop', title: { en: 'Stop', de: 'Stopp' }, tags: 'halt hand' },
      { name: 'hand-finger', title: { en: 'Pointing', de: 'Zeigen' }, tags: 'hinweis finger hint' },
      { name: 'hand-click', title: { en: 'Click', de: 'Klicken' }, tags: 'auswahl tippen select tap' },
      { name: 'hand-grab', title: { en: 'Grab', de: 'Greifen' }, tags: 'hand nehmen take' },
      { name: 'thumb-down', title: { en: 'Thumbs down', de: 'Daumen runter' }, tags: 'nein schlecht no bad' },
      { name: 'heart-handshake', title: { en: 'Handshake', de: 'Handschlag' }, tags: 'partnerschaft vertrauen deal partnership trust' },
    ],
  },
  {
    label: { en: 'Health & Misc', de: 'Gesundheit & Sonstiges' },
    icons: [
      { name: 'stethoscope', title: { en: 'Stethoscope', de: 'Stethoskop' }, tags: 'arzt medizin doctor medicine' },
      { name: 'first-aid-kit', title: { en: 'First aid', de: 'Erste Hilfe' }, tags: 'notfall medizin emergency medicine' },
      { name: 'pill', title: { en: 'Pill', de: 'Tablette' }, tags: 'medikament medication' },
      { name: 'activity', title: { en: 'Pulse', de: 'Puls' }, tags: 'gesundheit fitness health' },
      { name: 'leaf', title: { en: 'Leaf', de: 'Blatt' }, tags: 'natur nachhaltig öko nature sustainable eco' },
      { name: 'sun', title: { en: 'Sun', de: 'Sonne' }, tags: 'wetter solar weather' },
      { name: 'moon', title: { en: 'Moon', de: 'Mond' }, tags: 'nacht night' },
      { name: 'umbrella', title: { en: 'Umbrella', de: 'Regenschirm' }, tags: 'versicherung schutz wetter insurance protection weather' },
      { name: 'gift', title: { en: 'Gift', de: 'Geschenk' }, tags: 'bonus prämie present reward' },
      { name: 'shopping-cart', title: { en: 'Shopping cart', de: 'Warenkorb' }, tags: 'einkauf shop purchase' },
      { name: 'package', title: { en: 'Package', de: 'Paket' }, tags: 'versand lieferung shipping delivery' },
      { name: 'camera', title: { en: 'Camera', de: 'Kamera' }, tags: 'foto photo' },
      { name: 'music', title: { en: 'Music', de: 'Musik' }, tags: 'note ton sound' },
      { name: 'device-laptop', title: { en: 'Laptop', de: 'Laptop' }, tags: 'computer technik tech' },
      { name: 'device-mobile', title: { en: 'Smartphone', de: 'Smartphone' }, tags: 'handy mobil mobile phone' },
    ],
  },
]

const filtered = computed<IconGroup[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) {
    return GROUPS
  }
  return GROUPS.map((g) => ({
    label: g.label,
    icons: g.icons.filter(
      (i) =>
        i.name.includes(q) ||
        i.title.en.toLowerCase().includes(q) ||
        i.title.de.toLowerCase().includes(q) ||
        i.tags.includes(q)
    ),
  })).filter((g) => g.icons.length > 0)
})

const hasResults = computed(() => filtered.value.length > 0)

function pick(value: string): void {
  emit('update:modelValue', value)
  open.value = false
  query.value = ''
}
</script>

<style scoped>
.fb-iconpicker { position: relative; }

.fb-iconpicker__trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  padding: 6px 10px;
  cursor: pointer;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-2);
}

.fb-iconpicker__trigger:focus-visible {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}

.fb-iconpicker__current {
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border-radius: var(--fb-radius-sm);
  background: var(--fb-primary-soft);
  color: var(--fb-primary);
  font-size: 16px;
  flex: none;
}

.fb-iconpicker__placeholder { color: var(--fb-ink-3); }
.fb-iconpicker__label { flex: 1; text-align: start; }

.fb-iconpicker__backdrop { position: fixed; inset: 0; z-index: 50; }

.fb-iconpicker__panel {
  position: absolute;
  top: calc(100% + 6px);
  inset-inline: 0;
  z-index: 51;
  background: var(--fb-surface);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-lg);
  box-shadow: var(--fb-shadow-lg);
  padding: 10px;
  display: grid;
  gap: 8px;
}

.fb-iconpicker__search {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
  color: var(--fb-ink);
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  padding: 6px 10px;
}

.fb-iconpicker__search:focus {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}

.fb-iconpicker__scroll {
  max-height: 260px;
  overflow-y: auto;
  display: grid;
  gap: 10px;
}

.fb-iconpicker__none {
  display: flex;
  align-items: center;
  gap: 7px;
  border: none;
  background: none;
  padding: 4px 2px;
  cursor: pointer;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-3);
}

.fb-iconpicker__none:hover { color: var(--fb-ink); }

.fb-iconpicker__group { display: grid; gap: 5px; }

.fb-iconpicker__group-label {
  font-size: var(--fb-text-xs);
  font-weight: var(--fb-weight-semibold);
  color: var(--fb-ink-3);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.fb-iconpicker__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(34px, 1fr));
  gap: 4px;
}

.fb-iconpicker__item {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border: 1px solid transparent;
  background: none;
  border-radius: var(--fb-radius-sm);
  cursor: pointer;
  font-size: 17px;
  color: var(--fb-ink-2);
}

.fb-iconpicker__item:hover {
  background: var(--fb-primary-soft);
  color: var(--fb-primary);
}

.fb-iconpicker__item.is-active {
  background: var(--fb-primary-soft);
  border-color: var(--fb-primary);
  color: var(--fb-primary);
}

.fb-iconpicker__empty {
  margin: 0;
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-3);
  text-align: center;
  padding: 8px 0;
}
</style>
