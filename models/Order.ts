import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrderItem {
  menuItemId: mongoose.Types.ObjectId | string;
  name: string;
  price: number;
  qty: number;
  spiceLevel?: number;
  customizations?: string[];
}

export interface IOrder extends Document {
  orderId: string; // e.g. 'MHD-19382'
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: IOrderItem[];
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  discount: number;
  grandTotal: number;
  status: "pending" | "accepted" | "preparing" | "packed" | "out_for_delivery" | "delivered" | "cancelled";
  couponCode?: string;
  paymentMethod: "cash" | "online" | "whatsapp";
  paymentStatus: "pending" | "paid" | "failed";
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 },
  spiceLevel: { type: Number },
  customizations: [{ type: String }],
});

const OrderSchema: Schema<IOrder> = new Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    items: [OrderItemSchema],
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true, default: 0 },
    deliveryCharge: { type: Number, required: true, default: 0 },
    discount: { type: Number, required: true, default: 0 },
    grandTotal: { type: Number, required: true },
    status: {
      type: String,
      required: true,
      enum: ["pending", "accepted", "preparing", "packed", "out_for_delivery", "delivered", "cancelled"],
      default: "pending",
    },
    couponCode: { type: String },
    paymentMethod: { type: String, required: true, enum: ["cash", "online", "whatsapp"], default: "cash" },
    paymentStatus: { type: String, required: true, enum: ["pending", "paid", "failed"], default: "pending" },
    notes: { type: String },
  },
  { timestamps: true }
);

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
export default Order;
