import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/config/supabaseClient';
import { useUserData } from '@/hooks/useUserData';
import ListingItemCard from '@/components/marketplace/ListingItemCard';
import { Button } from '@/components/ui/button';
import { useToast } from "@/components/ui/use-toast";
import { AlertTriangle, Package, PlusCircle, Loader2, Edit3, Trash2, EyeOff, Eye, ToggleLeft, ToggleRight } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from 'framer-motion';

export const MyListingsPage = () => {
  const { user: profile } = useUserData();
  const { toast } = useToast();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (profile && profile.id) {
      fetchMyListings();
    } else if (profile === null) { 
      setLoading(false);
    }
  }, [profile]);

  const fetchMyListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from('marketplace_items')
        .select(`
          *,
          profiles ( username )
        `)
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;
      setListings(data || []);
    } catch (err) {
      console.error("Error fetching my listings:", err);
      setError(err.message || "Une erreur est survenue lors de la récupération de vos annonces.");
      toast({ title: "Erreur de chargement", description: err.message, variant: "destructive"});
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (listingId) => {
    try {
      const { error: deleteError } = await supabase
        .from('marketplace_items')
        .delete()
        .eq('id', listingId);

      if (deleteError) throw deleteError;

      // Optionally, delete photos from storage here if needed.
      // This requires knowing the photo paths and iterating.
      // For simplicity, skipping storage deletion in this example.

      setListings(prevListings => prevListings.filter(listing => listing.id !== listingId));
      toast({
        title: "Annonce supprimée",
        description: "Votre annonce a été supprimée avec succès.",
        variant: "success",
      });
    } catch (err) {
      console.error("Error deleting listing:", err);
      toast({
        title: "Erreur de suppression",
        description: err.message || "Impossible de supprimer l'annonce.",
        variant: "destructive",
      });
    }
  };
  
  const toggleListingActiveState = async (listingId, currentIsActive) => {
    try {
      const { data, error: updateError } = await supabase
        .from('marketplace_items')
        .update({ is_active: !currentIsActive })
        .eq('id', listingId)
        .select()
        .single();

      if (updateError) throw updateError;

      setListings(prevListings => 
        prevListings.map(listing => 
          listing.id === listingId ? { ...listing, is_active: !currentIsActive } : listing
        )
      );
      toast({
        title: `Annonce ${!currentIsActive ? 'réactivée' : 'désactivée'}`,
        description: `Votre annonce est maintenant ${!currentIsActive ? 'visible' : 'masquée'}.`,
        variant: "success",
      });
    } catch (err) {
      console.error("Error updating listing state:", err);
      toast({
        title: "Erreur de mise à jour",
        description: err.message || "Impossible de modifier l'état de l'annonce.",
        variant: "destructive",
      });
    }
  };
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2 } }
  };


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-6" />
        <p className="text-xl text-muted-foreground">Chargement de vos annonces...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-destructive/5 p-8 rounded-lg shadow-md border border-destructive text-center">
        <AlertTriangle className="h-16 w-16 text-destructive mb-6" />
        <h2 className="text-3xl font-semibold text-destructive mb-3">Erreur de chargement</h2>
        <p className="text-destructive/80 mb-6 max-w-md">{error}</p>
        <Button onClick={fetchMyListings} variant="destructive">
          Réessayer
        </Button>
      </div>
    );
  }

  if (!profile) {
     return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <AlertTriangle className="h-16 w-16 text-amber-500 mb-6" />
        <h2 className="text-3xl font-semibold text-foreground mb-3">Accès refusé</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          Vous devez être connecté pour voir vos annonces.
        </p>
        <Button asChild size="lg" className="bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 text-primary-foreground shadow-lg">
          <Link to="/connexion">Se connecter</Link>
        </Button>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <Package className="h-24 w-24 text-muted-foreground/50 mb-8" />
        <h2 className="text-3xl font-semibold text-foreground mb-3">Aucune annonce pour le moment.</h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          Vous n'avez pas encore créé d'annonce. Pourquoi ne pas commencer ?
        </p>
        <Button asChild size="lg" className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out transform hover:scale-105">
          <Link to="/marketplace/nouveau">
            <PlusCircle className="mr-2 h-5 w-5" />
            Créer ma première annonce
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-0">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row justify-between items-center mb-10 pb-6 border-b border-border"
      >
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-500">Mes Annonces</h1>
          <p className="text-muted-foreground mt-1">Gérez vos articles en vente ou à échanger.</p>
        </div>
        <Button asChild className="mt-4 sm:mt-0 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105">
          <Link to="/marketplace/nouveau">
            <PlusCircle className="mr-2 h-5 w-5" />
            Créer une nouvelle annonce
          </Link>
        </Button>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence>
          {listings.map(listing => (
            <motion.div 
              key={listing.id} 
              variants={itemVariants}
              exit="exit"
              layout
              className="flex flex-col"
            >
              <ListingItemCard listing={listing} isOwnerView={true} />
              <div className="mt-3 p-3 bg-card border border-border rounded-b-lg shadow-sm flex flex-col gap-2">
                 <Button variant={listing.is_active ? "outline" : "secondary"} size="sm" onClick={() => toggleListingActiveState(listing.id, listing.is_active)} className="w-full flex items-center justify-center gap-2">
                  {listing.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {listing.is_active ? 'Masquer' : 'Réactiver'}
                  {listing.is_active ? <ToggleRight className="h-5 w-5 text-green-500"/> : <ToggleLeft className="h-5 w-5 text-muted-foreground"/>}
                </Button>
                {/* <Button variant="outline" size="sm" asChild className="w-full">
                  <Link to={`/marketplace/modifier/${listing.id}`}>
                    <Edit3 className="mr-2 h-4 w-4" /> Modifier
                  </Link>
                </Button> */}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="w-full">
                      <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer cette annonce ?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Cette action est irréversible. Votre annonce "{listing.title}" sera définitivement supprimée.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteListing(listing.id)} className="bg-destructive hover:bg-destructive/90">
                        Confirmer la suppression
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};