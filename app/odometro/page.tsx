import { OdometerCluster } from "@/components/odometer-cluster";

export const metadata = {
  title: "Odómetro y Tablero TFT · RUTARG",
  description: "Medí tu kilometraje, velocidad y trips en vivo con tableros estilo KTM, Ducati, BMW y Royal Enfield.",
};

export default function OdometroPage() {
  return <OdometerCluster />;
}
