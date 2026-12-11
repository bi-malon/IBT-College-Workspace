// Paste the relevant lines into YOUR orders.service.ts. The controller must not mention mail.
// OrdersModule must import NotificationsModule.

async place(userId: number, dto: CreateOrderDto) {
  const order = await this.repo.save(/* ... build from dto + userId ... */);

  // The recipient is the order's OWNER from your users store, never dto.email.
  const owner = await this.users.findById(order.customerId);

  // No await: the customer never waits on a mail provider. orderPlaced never rejects.
  void this.notifications.orderPlaced(
    {
      id: order.id,
      customerId: order.customerId,
      restaurantName: restaurant.name,
      lines: order.lines.map((l) => ({ quantity: l.quantity, name: l.dishName, priceSantim: l.priceSantim })),
      totalSantim: order.totalSantim,
      area: order.area,
    },
    { id: owner.id, email: owner.email, name: owner.name },
  );

  return order; // POST /orders still returns 201 even when mail is down
}

// Exercise 1 — wherever a status transition is saved:
//   void this.notifications.orderStatusChanged(orderForMail, recipient, newStatus);
