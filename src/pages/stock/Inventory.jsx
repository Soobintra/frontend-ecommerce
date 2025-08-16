import Breadcrumbs from "../../components/Breadcrumbs";
export default function Inventory() {
  const items = [
    {
      id: 1,
      name: "Espresso Beans",
      category: "Coffee",
      stock: 25,
      unit: "kg",
    },
    { id: 2, name: "Milk", category: "Dairy", stock: 50, unit: "liters" },
    { id: 3, name: "Sugar", category: "Condiment", stock: 15, unit: "kg" },
    { id: 4, name: "Cups", category: "Supplies", stock: 300, unit: "pcs" },
    { id: 5, name: "Croissants", category: "Bakery", stock: 40, unit: "pcs" },
  ];

  return (
    <div className="rounded-2xl border bg-white p-6">
      <Breadcrumbs />
      <h2 className="text-lg font-semibold mb-4">Inventory</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border">
          <thead className="text-white bg-[#3e07d5]">
            <tr className="border">
              <th className="px-4 py-3 ">ID</th>
              <th className="px-4 py-3 ">Item Name</th>
              <th className="px-4 py-3 ">Category</th>
              <th className="px-4 py-3 ">Stock</th>
              <th className="px-4 py-3 ">Unit</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 border">
                <td className="px-4 py-2 ">{item.id}</td>
                <td className="px-4 py-2  font-medium">{item.name}</td>
                <td className="px-4 py-2 ">{item.category}</td>
                <td className="px-4 py-2 ">{item.stock}</td>
                <td className="px-4 py-2 ">{item.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
