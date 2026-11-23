import { PRO_LABELS } from '../pro/renderer/i18n.js'

const DE = {
  next: 'Weiter',
  back: 'Zurück',
  submit: 'Absenden',
  optional: 'optional',
  required_error: 'Dieses Feld ist erforderlich.',
  invalid_email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  min_digits: 'Bitte geben Sie mindestens %1 Ziffern ein.',
  max_digits: 'Bitte geben Sie höchstens %1 Ziffern ein.',
  exact_digits: 'Bitte geben Sie genau %1 Ziffern ein.',
  invalid_format: 'Bitte prüfen Sie das Format Ihrer Eingabe.',
  consent_error: 'Bitte stimmen Sie der Datenverarbeitung zu.',
  step_of: 'Schritt %1 von %2',
  choose: 'Bitte wählen …',
  trust: 'Ihre Daten bleiben auf diesem Server.',
  privacy: 'Datenschutzerklärung',
  consent_default:
    'Ich willige ein, dass meine Angaben zur Bearbeitung meiner Anfrage gespeichert werden.',
  restart: 'Neu starten',
  redirect_in: 'Weiterleitung in %1 Sekunden …',
}

const EN = {
  next: 'Next',
  back: 'Back',
  submit: 'Submit',
  optional: 'optional',
  required_error: 'This field is required.',
  invalid_email: 'Please enter a valid email address.',
  min_digits: 'Please enter at least %1 digits.',
  max_digits: 'Please enter no more than %1 digits.',
  exact_digits: 'Please enter exactly %1 digits.',
  invalid_format: 'Please check the format of your entry.',
  consent_error: 'Please agree to the data processing.',
  step_of: 'Step %1 of %2',
  choose: 'Please choose …',
  trust: 'Your data stays on this server.',
  privacy: 'Privacy policy',
  consent_default: 'I agree that my information may be stored to process my request.',
  restart: 'Start over',
  redirect_in: 'Redirecting in %1 seconds …',
}

const FR = {
  next: 'Suivant',
  back: 'Précédent',
  submit: 'Envoyer',
  optional: 'facultatif',
  required_error: 'Ce champ est obligatoire.',
  invalid_email: 'Veuillez saisir une adresse e-mail valide.',
  min_digits: 'Veuillez saisir au moins %1 chiffres.',
  max_digits: 'Veuillez saisir au maximum %1 chiffres.',
  exact_digits: 'Veuillez saisir exactement %1 chiffres.',
  invalid_format: 'Veuillez vérifier le format de votre saisie.',
  consent_error: 'Veuillez accepter le traitement des données.',
  step_of: 'Étape %1 sur %2',
  choose: 'Veuillez choisir …',
  trust: 'Vos données restent sur ce serveur.',
  privacy: 'Politique de confidentialité',
  consent_default:
    'J’accepte que mes informations soient enregistrées pour le traitement de ma demande.',
  restart: 'Recommencer',
  redirect_in: 'Redirection dans %1 secondes …',
}

const LOCALES = { de: DE, en: EN, fr: FR }
const LANGS = { de: 'de', en: 'en', fr: 'fr' }

export function createLabels(settings) {
  const locale = settings?.i18n?.locale || 'de-DE'
  const lang = LANGS[String(locale).slice(0, 2).toLowerCase()] || 'en'
  const overrides = settings?.i18n?.labels || {}
  const dict = { ...LOCALES[lang], ...(__FB_PRO__ ? PRO_LABELS[lang] : {}), ...overrides }

  const label = (key, ...args) => {
    let out = dict[key] ?? key
    args.forEach((arg, i) => {
      out = out.replace(`%${i + 1}`, String(arg))
    })
    return out
  }

  label.locale = locale
  return label
}
