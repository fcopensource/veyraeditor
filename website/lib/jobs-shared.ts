/* Developer jobs: the choices on the "Post a job" form and the rules a posting must meet. Shared by the form and the API. */

export const WORKPLACES = [["remote", "Remote"], ["hybrid", "Hybrid"], ["onsite", "On-site"]] as const;
export const JOB_TYPES = [["full_time", "Full-time"], ["part_time", "Part-time"], ["contract", "Contract"], ["internship", "Internship"]] as const;
export const LEVELS = [["entry", "Entry level"], ["mid", "Mid level"], ["senior", "Senior"], ["lead", "Lead / Principal"]] as const;
export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AED", "CAD", "AUD", "SGD"] as const;
export const PERIODS = [["year", "per year"], ["month", "per month"], ["hour", "per hour"]] as const;
/** How long a job stays open after it's approved. */
export const JOB_DAYS = 30;

type Choice = readonly (readonly [string, string])[];
export const labelOf = (list: Choice, key: string) => list.find(([k]) => k === key)?.[1] || key;
const keys = (list: Choice) => list.map(([k]) => k as string);

export interface JobInput {
  title: string; company: string; companyUrl: string; workplace: string; jobType: string; level: string;
  city: string; country: string; salaryMin: number | null; salaryMax: number | null; currency: string; period: string;
  tags: string; description: string; applyUrl: string; applyEmail: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (value: unknown, max: number) => typeof value === "string" ? value.replace(/\u0000/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max) : "";
const httpsUrl = (value: string) => { try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : ""; } catch { return ""; } };
const amount = (value: unknown) => {
  const text = typeof value === "number" ? String(value) : clean(value, 12).replace(/[,\s]/g, "");
  if (!text) return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= 0 && n <= 10_000_000 ? n : NaN;
};

/** Checks a submitted job. Returns the cleaned job, or the first problem to show next to the form. */
export function validateJob(input: Record<string, unknown>): { job: JobInput } | { error: string; field: string } {
  const description = typeof input.description === "string" ? input.description.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim().slice(0, 8000) : "";
  const job: JobInput = {
    title: clean(input.title, 100), company: clean(input.company, 100), companyUrl: clean(input.companyUrl, 300),
    workplace: clean(input.workplace, 10), jobType: clean(input.jobType, 12), level: clean(input.level, 8),
    city: clean(input.city, 80), country: clean(input.country, 56),
    salaryMin: amount(input.salaryMin), salaryMax: amount(input.salaryMax), currency: clean(input.currency, 3).toUpperCase(), period: clean(input.period, 6),
    tags: clean(input.tags, 250), description, applyUrl: clean(input.applyUrl, 500), applyEmail: clean(input.applyEmail, 254).toLowerCase(),
  };
  if (job.title.length < 4) return { error: "Please give the job a title, for example \"Senior React Developer\".", field: "title" };
  if (job.company.length < 2) return { error: "Please enter the company name.", field: "company" };
  if (job.companyUrl && !(job.companyUrl = httpsUrl(job.companyUrl))) return { error: "The company website must be a full https:// address.", field: "companyUrl" };
  if (!keys(WORKPLACES).includes(job.workplace)) return { error: "Please choose remote, hybrid or on-site.", field: "workplace" };
  if (!keys(JOB_TYPES).includes(job.jobType)) return { error: "Please choose the type of job.", field: "jobType" };
  if (!keys(LEVELS).includes(job.level)) return { error: "Please choose the experience level.", field: "level" };
  if (job.workplace !== "remote" && job.city.length < 2) return { error: "Please enter the city for a hybrid or on-site job.", field: "city" };
  if (job.country.length < 2) return { error: job.workplace === "remote" ? "Please enter the country (or region) people can work from." : "Please enter the country.", field: "country" };
  if (Number.isNaN(job.salaryMin) || Number.isNaN(job.salaryMax)) return { error: "Salary must be a whole number, without the currency sign.", field: "salaryMin" };
  if (job.salaryMin !== null || job.salaryMax !== null) {
    if (job.salaryMin !== null && job.salaryMax !== null && job.salaryMax < job.salaryMin) return { error: "The highest salary can't be lower than the lowest.", field: "salaryMax" };
    if (!(CURRENCIES as readonly string[]).includes(job.currency)) return { error: "Please choose the salary currency.", field: "currency" };
    if (!keys(PERIODS).includes(job.period)) return { error: "Please choose whether the salary is per year, month or hour.", field: "period" };
  } else { job.currency = ""; job.period = ""; }
  const tags = job.tags.split(",").map(t => t.trim()).filter(Boolean);
  if (tags.length > 8 || tags.some(t => t.length > 24 || !/^[\p{L}\p{N} +#.\-/]+$/u.test(t))) return { error: "Use up to 8 skills, separated by commas (for example: React, TypeScript, AWS).", field: "tags" };
  job.tags = tags.join(", ");
  if (job.description.length < 200) return { error: "Please describe the job in at least 200 characters: the work, the team and what you're looking for.", field: "description" };
  if (job.applyUrl && !(job.applyUrl = httpsUrl(job.applyUrl))) return { error: "The apply link must be a full https:// address.", field: "applyUrl" };
  if (job.applyEmail && !EMAIL.test(job.applyEmail)) return { error: "Please enter a valid email address for applications.", field: "applyEmail" };
  if (!job.applyUrl && !job.applyEmail) return { error: "Tell people how to apply: an apply link, an email address, or both.", field: "applyUrl" };
  if (input.confirm !== true && input.confirm !== "on") return { error: "Please confirm this is a real job and applicants are never charged.", field: "confirm" };
  return { job };
}

/** A description as blocks: runs of "- " lines become lists, other lines paragraphs. Blank lines also start a new block. */
export function descriptionBlocks(text: string): { list: boolean; lines: string[] }[] {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let current: { list: boolean; lines: string[] } | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) { current = null; continue; }
    const bullet = /^[-*•]\s+/.test(line);
    if (!current || current.list !== bullet) blocks.push(current = { list: bullet, lines: [] });
    current.lines.push(bullet ? line.replace(/^[-*•]\s+/, "") : line);
  }
  return blocks;
}

/** "Senior React Developer at Acme" → "senior-react-developer-at-acme" */
export const slugify = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "job";

/** "₹12,00,000 – ₹18,00,000 per year" style text, or "" when no salary was given. */
export function salaryText(min: number | null, max: number | null, currency: string, period: string) {
  if (min === null && max === null) return "";
  const money = (n: number) => { try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(n); } catch { return `${currency} ${n}`; } };
  const range = min !== null && max !== null && min !== max ? `${money(min)} – ${money(max)}` : money((min ?? max)!);
  return `${min !== null && max === null ? "From " : min === null ? "Up to " : ""}${range} ${labelOf(PERIODS, period)}`;
}
