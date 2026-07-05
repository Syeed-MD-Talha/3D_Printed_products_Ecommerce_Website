export default function AdminOrdersPage() {
  const orders = [
    { id: "#ORD-9021", date: "Oct 24, 2024", customer: "Evelyn Vance", status: "Processing", amount: "1,250.00 tk" },
    { id: "#ORD-9020", date: "Oct 23, 2024", customer: "Marcus Thorne", status: "Shipped", amount: "890.00 tk" },
    { id: "#ORD-9019", date: "Oct 21, 2024", customer: "Clara Hughes", status: "Delivered", amount: "3,400.00 tk" },
    { id: "#ORD-9018", date: "Oct 20, 2024", customer: "Silas Reed", status: "Delivered", amount: "650.00 tk" },
  ];

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
          Orders
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-2">
          Recent studio orders and fulfillment status.
        </p>
      </div>

      <section className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
              <th className="py-4 px-4 font-normal">Order ID</th>
              <th className="py-4 px-4 font-normal">Date</th>
              <th className="py-4 px-4 font-normal">Customer</th>
              <th className="py-4 px-4 font-normal">Status</th>
              <th className="py-4 px-4 font-normal text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="font-body text-body-md">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-b border-outline-variant hover:bg-surface-container-low transition-colors"
              >
                <td className="py-4 px-4 font-label-lg text-primary">{order.id}</td>
                <td className="py-4 px-4 text-on-surface-variant text-sm">{order.date}</td>
                <td className="py-4 px-4">{order.customer}</td>
                <td className="py-4 px-4">
                  <span
                    className={
                      "inline-flex items-center px-2 py-1 border text-[10px] uppercase tracking-wider " +
                      (order.status === "Processing"
                        ? "border-secondary text-secondary"
                        : order.status === "Shipped"
                        ? "border-primary text-primary"
                        : "border-outline text-outline")
                    }
                  >
                    {order.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-label-lg">{order.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
