import { Metadata } from "next";
import { PersonalProfileView } from "@/components/profile/PersonalProfileView";

export const metadata: Metadata = {
  title: "Kartik Phulwari (@kartikphulwari) | HAVEN Profile",
  description:
    "Builder at heart | Anime • Tech • Cybersec • Gaming. Currently crafting HAVEN.",
};

export default function ProfilePage() {
  return <PersonalProfileView />;
}
