// const API_BASE = "https://fakestoreapi.com";

// /** Get all categories */
// export async function fetchCategories() {
//   const res = await fetch(`${API_BASE}/products/categories`);
//   if (!res.ok) throw new Error("Failed to fetch categories");
//   return res.json();
// }

// /** Get products (optionally by category) */
// export async function fetchProducts(category) {
//   const url = category
//     ? `${API_BASE}/products/category/${category}`
//     : `${API_BASE}/products`;

//   const res = await fetch(url);
//   if (!res.ok) throw new Error("Failed to fetch products");
//   return res.json();
// }

// export async function fetchProductById(id) {
//   const res = await fetch(`${API_BASE}/products/${id}`);
//   if (!res.ok) throw new Error("Failed to fetch product");
//   return res.json();
// }


const API_BASE = "https://be.codecreation.site";

// =====================
// Categories
// =====================
export const fetchCategories = async () => {
  const res = await fetch(`${API_BASE}/webSiteOrder/GetAllCategoriesApi`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
};

// =====================
// Products (list)
// =====================
export const fetchProducts = async (categoryId) => {
  const url = categoryId
    ? `${API_BASE}/webSiteOrder/GetAllProductsApi?categoryId=${categoryId}`
    : `${API_BASE}/webSiteOrder/GetAllProductsApi`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
};

// =====================
// Product Details (by id)
// =====================
export const fetchProductById = async (id) => {
  const res = await fetch(
    `${API_BASE}/webSiteOrder/GetProductByIdApi?id=${id}`
  );

  if (!res.ok) throw new Error("Failed to fetch product details");
  return res.json();
};

export const placeOrder = async (payload) => {
  const res = await fetch(`${API_BASE}/webSiteOrder/PlaceOrder`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error("Order API failed");
  }

  return await res.json(); 
};





