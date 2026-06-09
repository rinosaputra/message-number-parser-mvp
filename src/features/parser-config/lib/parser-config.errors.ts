/**
 * Errors raised by the parser-configuration repositories.
 *
 * `FirestoreAuthError` is the same auth-required error used by the
 * `parsing-records` repository; it is re-exported from here so callers
 * that only import from `parser-config/lib` get the same type.
 *
 * `PublishedVersionImmutableError` is the defense-in-depth error raised
 * client-side when an attempt is made to mutate a parser version whose
 * `lifecycle === "published"`. The Firestore Security Rules in G4 also
 * block this; the error here is a fast, developer-friendly signal.
 */

import { FirestoreAuthError } from "@/features/parsing-history/lib/firestore-parsing-records";

export { FirestoreAuthError };

/**
 * Thrown when a caller tries to update or delete a parser version whose
 * `lifecycle` is `"published"`. Published versions are immutable snapshots
 * (G2 + G4); a new version must be created and published instead.
 */
export class PublishedVersionImmutableError extends Error {
  constructor(
    message = "Published parser versions are immutable. Create a new draft and publish it instead.",
  ) {
    super(message);
    this.name = "PublishedVersionImmutableError";
  }
}
