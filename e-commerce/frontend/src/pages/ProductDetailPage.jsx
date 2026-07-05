import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { request } from "../api";
import { useCart } from "../context/CartContext";
import StarRating from "../components/StarRating";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function ProductDetailPage({ session }) {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const [reviews, setReviews] = useState({
    average_rating: 0,
    total_reviews: 0,
    reviews: [],
  });
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");

  const isAdmin = session?.role === "admin";

  useEffect(() => {
    setLoading(true);
    setError("");
    setNotice("");
    setQuantity(1);
    request(`/products/${id}`)
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setReviewLoading(true);
    setReviewError("");
    request(`/products/${id}/reviews`)
      .then((data) => setReviews(data))
      .catch((err) => setReviewError(err.message))
      .finally(() => setReviewLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    setNotice("");
    setActionError("");
    if (!session) {
      setActionError("Please log in to add items to your bag.");
      return;
    }
    if (!product) return;

    setAdding(true);
    try {
      await addToCart(product, quantity);
      setNotice(`Added ${quantity} × ${product.name} to your bag.`);
    } catch (err) {
      setActionError(err.message || "Failed to add item to bag.");
    } finally {
      setAdding(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (newRating < 1 || newRating > 5) {
      setReviewError("Please select a star rating.");
      return;
    }
    setSubmittingReview(true);
    setReviewError("");
    try {
      const data = await request(`/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating: newRating,
          comment: newComment.trim() || null,
        }),
      });
      setReviews(data);
      setNewRating(0);
      setNewComment("");
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <main className="container-brand py-24">
        <p className="font-body text-body-md text-on-surface-variant">Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container-brand py-24 text-center">
        <h1 className="font-display text-headline-lg text-primary mb-4">Product Not Found</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-8">
          {error || "The product you are looking for does not exist."}
        </p>
        <Link to="/products" className="btn-outline">
          Back to Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="container-brand py-12 md:py-16">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest mb-8"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        Back to Collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-16">
        <div className="aspect-square border border-outline bg-surface-container-low overflow-hidden">
          <img
            src={product.image_url || PLACEHOLDER_IMAGE}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
            Limited Edition
          </span>
          <h1 className="font-display text-headline-lg text-primary mb-4">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <StarRating rating={Math.round(reviews.average_rating || 0)} size="md" />
            <span className="font-body text-body-md text-on-surface-variant">
              {reviews.average_rating?.toFixed(1) || "0.0"} ({reviews.total_reviews || 0} review
              {reviews.total_reviews === 1 ? "" : "s"})
            </span>
          </div>

          <p className="font-body text-body-lg text-primary mb-8">
            {Number(product.price).toFixed(2)} tk
          </p>

          <div className="border-t border-outline pt-6 mb-8">
            <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-3">
              Description
            </h2>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {product.description || "No description available."}
            </p>
          </div>

          {notice && (
            <div className="mb-4 p-4 border border-secondary bg-surface-container-low text-secondary font-body text-body-md">
              {notice}
            </div>
          )}

          {!notice && actionError && (
            <div className="mb-4 p-4 border border-red-500 bg-red-50 text-red-700 font-body text-body-md">
              {actionError}
              {!session && (
                <span className="ml-2">
                  <Link to="/login" className="underline hover:text-primary">
                    Log in
                  </Link>
                </span>
              )}
            </div>
          )}

          <div className="mt-auto border-t border-outline pt-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center border border-outline h-12 w-full sm:w-44 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-12 h-full shrink-0 flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors border-r border-outline"
                    aria-label="Decrease quantity"
                  >
                    <span className="material-symbols-outlined text-[18px]">remove</span>
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full h-full min-w-0 text-center font-body text-body-md bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-12 h-full shrink-0 flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors border-l border-outline"
                    aria-label="Increase quantity"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed h-12 flex-1"
                >
                  {adding ? "Adding..." : "Add to Cart"}
                </button>
              </div>

              <Link
                to="/products"
                className="inline-flex items-center justify-center sm:justify-start font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] mr-1">arrow_back</span>
                Continue Browsing
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-outline pt-12">
        <h2 className="font-display text-headline-sm text-primary mb-6">
          Customer Reviews
        </h2>

        {session && !isAdmin && (
          <form onSubmit={handleSubmitReview} className="mb-10 border border-outline p-6 bg-surface-container-low">
            <h3 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-4">
              Write a Review
            </h3>
            <div className="mb-4">
              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
                Rating
              </label>
              <StarRating rating={newRating} interactive onChange={setNewRating} size="lg" />
            </div>
            <div className="mb-4">
              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
                Comment
              </label>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts about this product..."
                rows={4}
                className="w-full input-border-only resize-y"
              />
            </div>
            {reviewError && (
              <p className="text-error font-body text-body-md mb-4">{reviewError}</p>
            )}
            <button
              type="submit"
              disabled={submittingReview}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}

        {!session && (
          <p className="font-body text-body-md text-on-surface-variant mb-10">
            Please{" "}
            <Link to="/login" className="text-secondary underline hover:text-primary">
              log in
            </Link>{" "}
            to write a review.
          </p>
        )}

        {reviewLoading ? (
          <p className="font-body text-body-md text-on-surface-variant">Loading reviews...</p>
        ) : reviews.reviews?.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant">
            No reviews yet. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {reviews.reviews?.map((review) => (
              <article key={review.id} className="border-b border-outline pb-6 last:border-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <StarRating rating={review.rating} size="sm" />
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="font-body text-body-md text-primary font-medium mb-1">
                  {review.user_name}
                </p>
                {review.comment && (
                  <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
