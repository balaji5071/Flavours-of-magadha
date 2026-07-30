import { connectToDatabase } from "@/lib/mongodb";
import ContactModel from "@/models/Contact";
import LocationModel from "@/models/Location";
import { Metadata } from "next";
import ContactClient from "./ContactClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Location & Support | Flavours of Mahadev",
  description: "Find us, reach us, or get help. Visit our royal kitchen, check delivery zones, and contact our support team.",
};

async function getContactData() {
  try {
    await connectToDatabase();
    const contact = await ContactModel.findOne({}).lean();
    const locations = await LocationModel.find({ active: true }).lean();
    return {
      contact: contact ? JSON.parse(JSON.stringify(contact)) : null,
      locations: JSON.parse(JSON.stringify(locations || [])),
    };
  } catch (error) {
    console.error("Error fetching contact data:", error);
    return { contact: null, locations: [] };
  }
}

export default async function ContactPage() {
  const { contact, locations } = await getContactData();
  return <ContactClient contact={contact} locations={locations} />;
}
