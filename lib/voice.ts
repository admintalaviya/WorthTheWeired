import type { Placement } from "./stats";
import type { QuestionType } from "./types";

export function comparisonLine(type: QuestionType, place: Placement): string {
  if (place.tiedLot) return "Everyone here named the same price. Including you.";
  if (place.isLowest) {
    return type === "name" ? "You’re the easiest yes in this lot." : "You’d spend less than anyone else here.";
  }
  if (place.isHighest) {
    return type === "name" ? "Apparently, this one is priceless to you." : "You want this more than anyone in the lot.";
  }
  if (place.lowerPercent <= 20) {
    return type === "name" ? "You’re surprisingly easy to convince." : "You’d barely open your wallet.";
  }
  if (place.lowerPercent <= 40) {
    return type === "name" ? "You’d take less than most of this crowd." : "You’re tempted, and still holding the receipt.";
  }
  if (place.lowerPercent <= 60) {
    return type === "name" ? "You’re sitting with the middle of the crowd." : "Your offer sits with the middle of the crowd.";
  }
  if (place.lowerPercent <= 85) {
    return type === "name" ? "Your price is higher than most people’s." : "You want this more than most people do.";
  }
  return type === "name" ? "Apparently, this one is nearly priceless to you." : "You would pay a wild amount for this.";
}

export function spreadInsight(lowUsd: number, medianUsd: number, highUsd: number): string {
  if (medianUsd <= 0) return "There isn’t a middle to read yet.";
  const ratio = highUsd / medianUsd;
  if (ratio >= 20) return "Answers fly apart. Some people shrugged. Others named a fortune.";
  if (ratio >= 8) return "The crowd is split. The middle is steady and the edges are not.";
  if (ratio >= 3) return "There’s a real range, with most people gathered near the middle.";
  return "This lot is weirdly in agreement.";
}

export function pairLine(type: QuestionType, youUsd: number, themUsd: number): string {
  if (youUsd === themUsd) return "You named the same price. The argument is a draw.";
  const youHigher = youUsd > themUsd;
  if (type === "name") {
    return youHigher ? "You’d need more than they would. Harder to convince." : "You’d take less than they would. Easier yes.";
  }
  return youHigher ? "You’d pay more than they would." : "You’d pay less than they would.";
}

export function methodLine(): string {
  return "Anyone who opens this lot can name one price. The Internet’s Price is the middle of the people who named one, opening lot included. It is not a price for the whole world.";
}

export function methodSummary(): string {
  return "How the middle works";
}

export function priceHelpLine(minLabel: string): string {
  return `From about ${minLabel}. Ridiculous numbers are fine. This number is an opinion — WorthTheWeird does not pay it, charge it, or auction it.`;
}

export function lotLine(summary: { count: number; starterCount: number; visitorCount: number }): string {
  const opening = summary.starterCount === 1 ? "1 is the opening lot" : `${summary.starterCount} are the opening lot`;
  const visitors = summary.visitorCount === 1 ? "1 was named by a visitor" : `${summary.visitorCount} were named by visitors`;
  return `${summary.count} answers. ${opening}, printed so the board was not empty. ${visitors}.`;
}

/** Push after the reveal — next stamp or a duel. */
export function encoreLine(place: Placement, yours: boolean): string {
  if (!yours) return "Name yours. See where you sit against this tag.";
  if (place.tiedLot) return "Everyone named the same. Challenge someone who won’t.";
  if (place.isLowest) return "You’re the lightest tag here. Dare a friend to go lower — or stamp another lot.";
  if (place.isHighest) return "You’re out on the edge. Challenge someone to match you — or stamp another lot.";
  if (place.lowerPercent <= 40) return "You’re lighter than most. One more lot before the board moves.";
  if (place.lowerPercent <= 60) return "You’re with the middle. Stamp another, or challenge a friend who’ll argue.";
  return "You’re heavier than most. Challenge a friend — or keep stamping.";
}
