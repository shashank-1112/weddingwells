import type { Wedding } from "./wedding";
const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));
export function validateWedding(wedding: Wedding, step: number) {
  if (step === 1 && (!wedding.bride.name.trim() || !wedding.groom.name.trim()))
    return "Please enter both names to continue.";
  if (step === 2 && !validDate(wedding.date))
    return "Please enter a valid wedding date.";
  if (
    step === 2 &&
    wedding.contact &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wedding.contact)
  )
    return "Please enter a valid contact email.";
  if (step === 3 && wedding.visible.events && !wedding.events.length)
    return "Add at least one ceremony for your invitation.";
  if (
    step === 3 &&
    wedding.events.some(
      (event) =>
        !event.name.trim() ||
        !validDate(event.date) ||
        !event.time ||
        !event.venue.trim(),
    )
  )
    return "Complete the name, date, time and venue for every event.";
  if (
    step === 4 &&
    wedding.story.some(
      (chapter) => !chapter.title.trim() || !chapter.text.trim(),
    )
  )
    return "Give every story chapter a title and a description, or remove the empty chapter.";
  return "";
}
export function firstInvalidStep(wedding: Wedding) {
  return [1, 2, 3, 4].find((step) => validateWedding(wedding, step));
}
