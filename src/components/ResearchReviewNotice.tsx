import type { ReviewStatus } from '../domain/peer-link';

// Words carry the status; the highlighter edge on "not reviewed" is a second cue, never the only one.
export function ResearchReviewNotice({ author, review }: { author: string; review: ReviewStatus }) {
  if (review.state === 'reviewed') return <p className="notice notice-review" role="status"><strong>Reviewed research.</strong> The research library’s maintainers reviewed this guide’s sources and fairness (research as of {review.asOfDate}). Review doesn’t make every claim true.</p>;
  if (review.state === 'unreviewed') return <p className="notice notice-review notice-review-pending" role="status"><strong>Not reviewed yet.</strong> {author}’s research for this guide is in a public research library, but its maintainers haven’t reviewed it. Treat the claims as {author}’s own research.</p>;
  return <p className="notice notice-review notice-review-pending" role="status"><strong>Review status unknown.</strong> The research loaded and matched its fingerprint, but its review status couldn’t be checked.</p>;
}
