import mongoose, { Schema, Document, Model } from "mongoose";

export interface IContact extends Document {
  phone: string;
  whatsApp: string;
  email: string;
  googleMapUrl: string;
  address: string;
  workingHours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  emergencyNumber: string;
  customerCare: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema: Schema<IContact> = new Schema(
  {
    phone: { type: String, default: "+91 98765 43210" },
    whatsApp: { type: String, default: "919876543210" },
    email: { type: String, default: "concierge@flavours-mahadev.com" },
    googleMapUrl: { type: String, default: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3606.812239460222!2d82.9972323!3d25.3218654!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e2e2133aab37f%3A0xc4f9547d2ea1e17e!2sVaranasi%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" },
    address: { type: String, default: "Plot No. 42, Heritage Enclave, Civil Lines, Varanasi, Uttar Pradesh" },
    workingHours: {
      weekdays: { type: String, default: "11:00 AM - 11:00 PM" },
      saturday: { type: String, default: "12:00 PM - 12:00 AM" },
      sunday: { type: String, default: "12:00 PM - 10:00 PM" },
    },
    emergencyNumber: { type: String, default: "+91 98765 43211" },
    customerCare: { type: String, default: "+91 98765 43212" },
  },
  { timestamps: true }
);

const Contact: Model<IContact> = mongoose.models.Contact || mongoose.model<IContact>("Contact", ContactSchema);
export default Contact;
