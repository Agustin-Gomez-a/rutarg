import Link from "next/link";
import { redirect } from "next/navigation";
import { GarageMotos } from "@/components/garage-motos";
import { Icon } from "@/components/icons";
import { LogoutButton } from "@/components/logout-button";
import { getCurrentUser } from "@/lib/auth";
import { listUserMotorcycles } from "@/lib/motos";
import { findRide, getJoinedRideIds } from "@/lib/rides";

export const dynamic = "force-dynamic";

export default async function GaragePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  const [joinedIds, motos] = await Promise.all([
    getJoinedRideIds(user.id),
    listUserMotorcycles(user.id),
  ]);
  const joinedRides = (await Promise.all(joinedIds.map((id) => findRide(id)))).filter(
    (ride) => ride !== null
  );

  return (
    <main className="page-shell account-page">
      <div className="account-heading">
        <div>
          <span className="eyebrow">
            <span className="status-dot active" /> MI ESPACIO ViajAR
          </span>
          <h1>
            Buen camino,
            <br />
            <em>{user.name.split(" ")[0]}.</em>
          </h1>
          <p>Tu perfil de rider y tus motos están listos para la próxima salida.</p>
        </div>
        <LogoutButton />
      </div>

      <div className="garage-motos-wrap">
        <GarageMotos initialMotos={motos} />
      </div>

      <div className="account-grid">
        <section className="account-card">
          <span className="eyebrow">
            <Icon name="motorcycle" size={15} /> TU PERFIL
          </span>
          <h2>{user.name}</h2>
          <p>@{user.username}</p>
          <div className="account-facts">
            <div className="account-fact">
              <small>Ciudad</small>
              <strong>{user.city}</strong>
            </div>
            <div className="account-fact">
              <small>Moto principal</small>
              <strong>
                {motos[0]
                  ? `${motos[0].brand} ${motos[0].model} ${motos[0].year}`
                  : user.bikeModel || "Todavía sin cargar"}
              </strong>
            </div>
          </div>
        </section>

        <section className="account-card">
          <span className="eyebrow">
            <Icon name="route" size={15} /> PRÓXIMO PASO
          </span>
          <h2>La ruta te espera.</h2>
          <p>Explorá rutas destacadas o armá un plan para que otros riders se sumen.</p>
          <div className="account-action-row">
            <Link className="button button-red" href="/rutas">
              Ver rutas <Icon name="arrow" size={17} />
            </Link>
            <Link className="account-secondary-link" href="/salidas/nueva">
              Publicar una salida <Icon name="plus" size={15} />
            </Link>
          </div>
        </section>

        <section className="account-card">
          <span className="eyebrow">
            <Icon name="shield" size={15} /> MANTENIMIENTO &amp; TABLERO
          </span>
          <h2>Prepará tu salida.</h2>
          <p>
            Controlá aceite, cadena, limpieza, papeles y nafta o abrí el tablero TFT para tus kilómetros.
          </p>
          <div className="account-action-row">
            <Link className="button button-dark" href="/mantenimiento">
              Mantenimiento <Icon name="arrow" size={16} />
            </Link>
            <Link className="account-secondary-link" href="/odometro">
              Odómetro TFT <Icon name="arrowUp" size={15} />
            </Link>
            <Link className="account-secondary-link" href="/mi-garage/rodar">
              Modo Solo <Icon name="arrowUp" size={15} />
            </Link>
          </div>
        </section>

        <section className="account-card">
          <span className="eyebrow">
            <Icon name="calendar" size={15} /> TUS INSCRIPCIONES
          </span>
          <h2>
            {joinedRides.length
              ? `${joinedRides.length} salida${joinedRides.length === 1 ? "" : "s"}`
              : "Rodamos pronto."}
          </h2>
          <p>
            {joinedRides.length
              ? "Estas son las próximas salidas a las que te sumaste."
              : "Cuando te anotes a una salida, vas a encontrarla en esta sección."}
          </p>
          {joinedRides.length ? (
            <div className="joined-rides-list">
              {joinedRides.map((ride) => (
                <Link key={ride.id} href={`/salidas/${ride.id}`} className="joined-ride-link">
                  {ride.title}
                  <Icon name="arrowUp" size={15} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-rides">Todavía no te sumaste a ninguna salida.</div>
          )}
        </section>
      </div>
    </main>
  );
}
