"use client";

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useBuildingsStore } from '@/hooks/use-buildings-store';
import { useMetersStore } from '@/hooks/use-meters-store';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MeterRequestForm } from '@/components/meter-request-form';
import { MeterInstallationForm } from '@/components/meter-installation-form';
import { EquipmentCommissioningForm } from '@/components/equipment-commissioning-form';
import { CheckCircle, Circle, CircleDotDashed, List, PlusSquare, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

const NewMeterWorkflowComponent = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id: buildingId } = params;
  const { buildings, updateBuilding } = useBuildingsStore();
  const { meters, addMeter, updateMeter } = useMetersStore();
  const { toast } = useToast();

  const workflowParam = searchParams.get('workflow');
  const [workflowChoice, setWorkflowChoice] = useState<'existing' | 'new' | null>(workflowParam as 'existing' | 'new' | null);

  const buildingItem = Array.isArray(buildingId) ? undefined : buildings.find(b => b.id === buildingId);

  const [currentStep, setCurrentStep] = useState(1);
  const [wipMeter, setWipMeter] = useState(undefined);

  useEffect(() => {
    if (buildingItem) {
      if (workflowParam) {
        setWorkflowChoice(workflowParam as 'existing' | 'new');
      } else if (buildingItem.meterId) {
        const meter = meters.find(m => m.id === buildingItem.meterId);
        if (meter) {
          setWipMeter(meter);
          setCurrentStep(buildingItem.status === 'En service' ? 4 : 3);
          setWorkflowChoice('new');
          return;
        }
      }
    }
  }, [buildingItem, meters, workflowChoice, workflowParam]);

  if (!buildingItem) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  const handleStep1Finish = (data) => {
    const newMeter = {
      id: `MTR-WIP-${Date.now()}`,
      status: 'En cours',
      typeTension: data.typeTension,
      policeNumber: data.policeNumber,
      dateDemandeInstallation: format(data.dateDemandeInstallation, 'yyyy-MM-dd'),
      lastUpdate: format(new Date(), 'yyyy-MM-dd'),
      districtSteg: data.districtSteg,
      description: `Demande pour bâtiment ${buildingItem.name}`,
      phase: data.phase,
      amperage: data.amperage,
      amperageAutre: data.amperageAutre,
    };
    addMeter(newMeter);

    updateBuilding({
      ...buildingItem,
      meterId: newMeter.id,
      lastUpdate: format(new Date(), 'yyyy-MM-dd'),
    });

    setWipMeter(newMeter);
    setCurrentStep(2);
  };

  const handleStep2Finish = (data) => {
    if (wipMeter && buildingItem) {
      const tempId = wipMeter.id;
      const updatedWipMeter = {
        ...wipMeter,
        ...data,
        id: data.id,
        lastUpdate: format(new Date(), 'yyyy-MM-dd'),
        status: 'En cours',
      };

      updateMeter(updatedWipMeter, tempId);

      updateBuilding({
        ...buildingItem,
        meterId: updatedWipMeter.id,
        status: 'En cours',
        lastUpdate: format(new Date(), 'yyyy-MM-dd'),
      });

      setWipMeter(updatedWipMeter);
      setCurrentStep(3);
    }
  };

  const handleStep3Finish = (data) => {
    if (wipMeter && buildingItem) {
      const finalMeterId = wipMeter.id;
      if (finalMeterId && !finalMeterId.startsWith('MTR-WIP-')) {
        const meterToUpdate = meters.find(m => m.id === finalMeterId);
        if (meterToUpdate && meterToUpdate.status !== 'En service') {
          updateMeter({
            ...meterToUpdate,
            status: 'En service',
            lastUpdate: format(new Date(), 'yyyy-MM-dd'),
          });
        }
      }

      updateBuilding({
        ...buildingItem,
        status: 'En service',
        dateMiseEnService: data.dateMiseEnService,
        meterId: finalMeterId,
        lastUpdate: format(new Date(), 'yyyy-MM-dd'),
      });

      router.push('/dashboard/buildings');
    }
  };

  const getStepIcon = (step) => {
    if (currentStep > step) {
      return <CheckCircle className="h-6 w-6 text-green-500" />;
    }
    if (currentStep === step) {
      return <CircleDotDashed className="h-6 w-6 text-primary animate-pulse" />;
    }
    return <Circle className="h-6 w-6 text-muted-foreground" />;
  };

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Nouveau Compteur pour le Bâtiment: <span className="font-mono text-primary">{buildingItem.name}</span></CardTitle>
          <CardDescription>
            {workflowChoice === 'new' ? "Suivez les étapes pour demander et installer un nouveau compteur pour ce bâtiment." : "Choisissez une méthode pour affecter un compteur à ce bâtiment."}
          </CardDescription>
        </CardHeader>
        {workflowChoice === 'new' && (
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="flex items-center gap-2">
                {getStepIcon(1)}
                <span className={cn(currentStep >= 1 && "font-semibold")}>1. Demande</span>
              </div>
              <Separator className="flex-1" />
              <div className="flex items-center gap-2">
                {getStepIcon(2)}
                <span className={cn(currentStep >= 2 && "font-semibold")}>2. Installation Compteur</span>
              </div>
              <Separator className="flex-1" />
              <div className="flex items-center gap-2">
                {getStepIcon(3)}
                <span className={cn(currentStep >= 3 && "font-semibold")}>3. Mise en Service</span>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {!workflowChoice && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Link href={`/dashboard/buildings/${buildingId}/new-meter?workflow=existing`}>
            <Card className="cursor-pointer hover:bg-accent hover:border-primary transition-all h-full">
              <CardHeader className="flex flex-row items-center gap-4">
                <List className="h-10 w-10 text-primary" />
                <div className="flex-1">
                  <CardTitle>Affecter un Compteur Existant</CardTitle>
                  <CardDescription>Choisir parmi les compteurs déjà installés.</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
          <Link href={`/dashboard/buildings/${buildingId}/new-meter?workflow=new`}>
            <Card className="cursor-pointer hover:bg-accent hover:border-primary transition-all h-full">
              <CardHeader className="flex flex-row items-center gap-4">
                <PlusSquare className="h-10 w-10 text-primary" />
                <div className="flex-1">
                  <CardTitle>Nouvelle Demande de Compteur</CardTitle>
                  <CardDescription>Lancer le processus de demande pour un nouveau compteur.</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        </div>
      )}

      {workflowChoice === 'existing' && (
        <AssignExistingMeterForm buildingId={buildingItem.id} />
      )}

      {workflowChoice === 'new' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <Card>
            <CardHeader>
              <CardTitle>Étape 1: Demande de Compteur</CardTitle>
              <CardDescription>Informations pour la demande initiale.</CardDescription>
            </CardHeader>
            <CardContent>
              <MeterRequestForm
                building={buildingItem}
                onFinished={handleStep1Finish}
                isFinished={currentStep > 1}
                initialData={wipMeter}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Étape 2: Installation du Compteur</CardTitle>
              <CardDescription>Saisir les informations du compteur physique.</CardDescription>
            </CardHeader>
            <CardContent>
              <MeterInstallationForm
                onFinished={handleStep2Finish}
                isFinished={currentStep > 2}
                meterId={wipMeter?.id}
                initialData={wipMeter}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Étape 3: Mise en Service</CardTitle>
              <CardDescription>Finaliser la mise en service du bâtiment.</CardDescription>
            </CardHeader>
            <CardContent>
              <EquipmentCommissioningForm
                building={buildingItem}
                onFinished={handleStep3Finish}
                isFinished={currentStep > 3}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

const existingMeterSchema = z.object({
  meterId: z.string().min(1, "Veuillez sélectionner un compteur."),
});
type ExistingMeterFormValues = z.infer<typeof existingMeterSchema>;

const AssignExistingMeterForm = ({ buildingId }: { buildingId: string }) => {
  const router = useRouter();
  const { toast } = useToast();
  const { buildings, updateBuilding } = useBuildingsStore();
  const { meters } = useMetersStore();
  const buildingItem = buildings.find(b => b.id === buildingId);

  const availableMeters = meters.filter(m => !m.buildingId && m.status === 'En service');

  const form = useForm({
    resolver: zodResolver(existingMeterSchema),
    defaultValues: { meterId: '' },
  });

  const onSubmit = (values: ExistingMeterFormValues) => {
    if (buildingItem) {
      updateBuilding({
        ...buildingItem,
        meterId: values.meterId,
        status: 'En service',
        lastUpdate: format(new Date(), 'yyyy-MM-dd'),
      });
      toast({
        title: 'Compteur Assigné',
        description: `Le compteur ${values.meterId} a été assigné au bâtiment ${buildingItem.name}.`,
      });
      router.push('/dashboard/buildings');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Affecter un Compteur Existant</CardTitle>
        <CardDescription>Sélectionnez un compteur extérieur disponible pour l'associer à ce bâtiment.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="meterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Compteurs Extérieurs Disponibles</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un compteur..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableMeters.length > 0 ? (
                        availableMeters.map(meter => (
                          <SelectItem key={meter.id} value={meter.id}>
                            {meter.id} - {meter.description || 'N/A'}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-4 text-center text-sm text-muted-foreground">Aucun compteur extérieur disponible.</div>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={!form.formState.isValid || form.formState.isSubmitting}>
                <Save className="mr-2 h-4 w-4" /> Enregistrer l'Association
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default NewMeterWorkflowComponent;
