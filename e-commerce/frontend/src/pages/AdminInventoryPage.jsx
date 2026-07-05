import { useEffect, useState } from "react";
import { request } from "../api";
import AutoResizeTextarea from "../components/AutoResizeTextarea";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

const CATEGORIES = [
  "Desk & Office Organizers",
  "Fashion & Accessories",
  "Home Decor / Gadget Stands",
  "Custom / On-Demand Prints",
];

export default function AdminInventoryPage({ setNotice, setError }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState({
    name: "",
    price: "",
    description: "",
    image_url: "",
    category: CATEGORIES[0],
  });
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editImage, setEditImage] = useState(null);

  const loadProducts = () => {
    setLoading(true);
    request("/products")
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const readImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read the selected image."));
      reader.readAsDataURL(file);
    });

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      setImageDataUrl(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      event.target.value = "";
    }
  };

  const handleEditImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      setEditImage(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      event.target.value = "";
    }
  };

  const submitCreate = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const image_url = imageDataUrl || creating.image_url;
      await request("/products", {
        method: "POST",
        body: JSON.stringify({
          name: creating.name,
          price: Number(creating.price),
          description: creating.description,
          image_url,
          category: creating.category,
        }),
      });
      setCreating({ name: "", price: "", description: "", image_url: "", category: CATEGORIES[0] });
      setImageDataUrl(null);
      setNotice("Product created.");
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (product) => {
    setEditing({
      id: product.id,
      name: product.name,
      price: String(product.price),
      description: product.description,
      image_url: product.image_url,
      category: product.category || CATEGORIES[0],
    });
    setEditImage(null);
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditImage(null);
  };

  const submitEdit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const image_url = editImage || editing.image_url;
      await request(`/products/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editing.name,
          price: Number(editing.price),
          description: editing.description,
          image_url,
          category: editing.category,
        }),
      });
      setNotice("Product updated.");
      cancelEdit();
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteProduct = async (id) => {
    setError("");
    setNotice("");
    try {
      await request(`/products/${id}`, { method: "DELETE" });
      setNotice("Product deleted.");
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
          Inventory
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-2">
          Manage active listings and add new works.
        </p>
      </div>

      <section className="border border-primary p-6 bg-surface-container-low">
        <h2 className="font-display text-headline-sm text-primary mb-6">Add New Work</h2>
        <form onSubmit={submitCreate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            value={creating.name}
            onChange={(e) => setCreating({ ...creating, name: e.target.value })}
            placeholder="Product name"
            className="input-border-only"
            required
          />
          <input
            type="number"
            step="0.01"
            value={creating.price}
            onChange={(e) => setCreating({ ...creating, price: e.target.value })}
            placeholder="Price"
            className="input-border-only"
            required
          />
          <select
            value={creating.category}
            onChange={(e) => setCreating({ ...creating, category: e.target.value })}
            className="input-border-only md:col-span-2"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <AutoResizeTextarea
            value={creating.description}
            onChange={(e) => setCreating({ ...creating, description: e.target.value })}
            placeholder="Description / material"
            className="md:col-span-2"
          />
          <div className="md:col-span-2">
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
              Upload image
            </label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="mb-2" />
            {imageDataUrl ? (
              <div className="flex items-center gap-4">
                <img src={imageDataUrl} alt="Preview" className="w-24 h-24 object-cover border border-outline" />
                <button
                  type="button"
                  onClick={() => setImageDataUrl(null)}
                  className="font-label-sm text-label-sm text-secondary underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <input
                value={creating.image_url}
                onChange={(e) => setCreating({ ...creating, image_url: e.target.value })}
                placeholder="Or paste an image URL"
                className="input-border-only"
              />
            )}
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="btn-primary">
              Add Product
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="font-display text-headline-sm text-primary mb-6">Current Listings</h2>
        {loading ? (
          <p className="font-body text-body-md text-on-surface-variant">Loading inventory...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <article key={product.id} className="border border-outline bg-surface">
                <div className="h-64 relative overflow-hidden bg-surface-container-low border-b border-outline">
                  <img
                    src={product.image_url || PLACEHOLDER_IMAGE}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-headline-sm text-primary mb-2">{product.name}</h3>
                  <p className="font-label-sm text-label-sm text-on-surface-variant tracking-widest mb-2">
                    {Number(product.price).toFixed(2)} tk
                  </p>
                  <p className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4">
                    {product.category}
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex gap-4">
                    <button
                      onClick={() => startEdit(product)}
                      className="font-label-sm text-label-sm text-primary hover:underline uppercase tracking-widest"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="font-label-sm text-label-sm text-error hover:underline uppercase tracking-widest"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl bg-surface border border-primary p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-headline-sm text-primary">Edit Product</h2>
              <button
                onClick={cancelEdit}
                className="text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={submitEdit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Product name"
                className="input-border-only"
                required
              />
              <input
                type="number"
                step="0.01"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                placeholder="Price"
                className="input-border-only"
                required
              />
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="input-border-only md:col-span-2"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <AutoResizeTextarea
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Description / material"
                className="md:col-span-2"
              />
              <div className="md:col-span-2">
                <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
                  Image
                </label>
                <div className="flex items-start gap-4 mb-2">
                  <img
                    src={editImage || editing.image_url || PLACEHOLDER_IMAGE}
                    alt="Current"
                    className="w-32 h-32 object-cover border border-outline"
                  />
                  <div className="flex flex-col gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageUpload}
                    />
                    {editImage && (
                      <button
                        type="button"
                        onClick={() => setEditImage(null)}
                        className="font-label-sm text-label-sm text-secondary underline"
                      >
                        Revert to current image
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="md:col-span-2 flex gap-4">
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
