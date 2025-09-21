"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Building2, Edit, Network, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useBuildingsStore } from "@/hooks/use-buildings-store";
import { useUser } from "@/hooks/use-user";
import Link from "next/link";
import { getLocationLabel, getNatureLabel, getProprieteBadgeVariant } from "@/lib/building-utils";

export default function BuildingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { buildings, fetchBuildings } = useBuildingsStore();
  const { user } = useUser();
  const [loading, setLoading] = useState(true);

  const buildingId = params.id as string;
  const building = buildings.find(b => b.id === buildingId);

  useEffect(() => {
    if (buildings.length === 0) {
      fetchBuildings().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [buildings.length, fetchBuildings]);

  const canEditBuildings = user.role === 'Moyen Bâtiment' || user.role === 'Admin';
  const canAddEquipment = user.role === 'Déploiement' || user.role === 'Etude et Planification' || user.role === 'Admin';
  const canManageMeters = user.role === "Déploiement" || user.role === 'Admin';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <Building2 className="h-16 w-16 text-muted-foreground" />
        <h3 className="mt-6 text-xl font-semibold">Bâtiment non trouvé</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Le bâtiment demandé n'existe pas ou a été supprimé.
        </p>
        <Button className="mt-6" onClick={() => router.push('/dashboard/buildings')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux bâtiments
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/buildings')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{building.name}</h1>
            <p className="text-muted-foreground">Code: {building.code}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canAddEquipment && (
            <Button asChild>
              <Link href={`/dashboard/equipment/new?buildingId=${building.id}`}>
                <Network className="mr-2 h-4 w-4" />
                Ajouter équipement
              </Link>
            </Button>
          )}
          {canManageMeters && !building.meterId && (
            <Button variant="outline" asChild>
              <Link href={`/dashboard/buildings/${building.id}/new-meter`}>
                <Gauge className="mr-2 h-4 w-4" />
                Gérer le compteur
              </Link>
            </Button>
          )}
          {canEditBuildings && (
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Button>
          )}
        </div>
      </div>

      {/* Building Information Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Informations générales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Nom du site</label>
              <p className="text-lg">{building.name}</p>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-muted-foreground">Code bâtiment</label>
              <p className="font-mono text-lg">{building.code}</p>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-muted-foreground">Commune</label>
              <p className="text-lg">{building.commune}</p>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-muted-foreground">Localisation</label>
              <p className="text-lg">{getLocationLabel(building.localisation)}</p>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-muted-foreground">Adresse</label>
              <p className="text-lg">{building.address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Property & Nature Information */}
        <Card>
          <CardHeader>
            <CardTitle>Propriété et nature</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Propriété</label>
              <div className="mt-1">
                <Badge variant={getProprieteBadgeVariant(building.propriete)}>
                  {building.propriete}
                </Badge>
              </div>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-muted-foreground">Nature</label>
              <div className="mt-1">
                <Badge variant="secondary">
                  {getNatureLabel(building.nature)}
                </Badge>
              </div>
            </div>
            {building.meterId && (
              <>
                <Separator />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ID Compteur</label>
                  <p className="font-mono text-lg">{building.meterId}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Coordinates & Maps */}
        {(building.coordX || building.coordY) && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Coordonnées géographiques
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Longitude (X)</label>
                  <p className="font-mono text-lg">{building.coordX || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Latitude (Y)</label>
                  <p className="font-mono text-lg">{building.coordY || 'N/A'}</p>
                </div>
                {building.googleMapsUrl && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Google Maps</label>
                    <div className="mt-1">
                      <Button variant="outline" size="sm" asChild>
                        <a href={building.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                          <MapPin className="mr-2 h-4 w-4" />
                          Voir sur la carte
                        </a>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
