import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileDown, Mic, Sparkles } from "lucide-react";
import { MicArt } from "@/components/ui/Illustrations";

export default function Home() {
  return (
    <main className="welcome">
      <div className="welcome-logo">
        <Image
          src="/logo-minutas.png"
          alt="Minutas"
          width={1842}
          height={439}
          priority
        />
      </div>
      <div className="welcome-copy">
        <h1>
          Cada reunión,
          <br />
          un paso <span className="serif">adelante.</span>
        </h1>
        <p>
          Vos grabás, la IA resume: una minuta clara, lista para compartir.
        </p>
      </div>
      <div className="welcome-art">
        <MicArt />
      </div>
      <ul className="welcome-steps" aria-label="Cómo funciona">
        <li>
          <span>
            <Mic size={18} />
          </span>
          Grabá
        </li>
        <li>
          <span>
            <Sparkles size={18} />
          </span>
          Transformá
        </li>
        <li>
          <span>
            <FileDown size={18} />
          </span>
          Exportá
        </li>
      </ul>
      <Link href="/reuniones/nueva" className="welcome-start">
        Empezar una reunión
        <span className="welcome-arrow">
          <ArrowRight size={24} />
        </span>
      </Link>
    </main>
  );
}
