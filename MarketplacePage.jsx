import React, { useState, useEffect } from 'react';
import MarketplaceNav from '@/components/marketplace/MarketplaceNav';
import ListingItemCard from '@/components/marketplace/ListingItemCard';
import { supabase } from '@/config/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, PackageSearch, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  "Raquettes", "Chaussures", "Textile Homme", "Textile Femme", "Balles", 
  "Sacs", "Cordages", "Grips & Surgrips", "Accessoires Divers", "Matériel Club"
];
const ALL_CATEGORIES_VALUE = "all_categories_filter_value";

export const MarketplacePage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES_VALUE);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('created_at_desc');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'sale', 'trade'

  useEffect(() => {
    fetchListings();
  }, [searchTerm, categoryFilter, priceRange, sortBy, activeTab]);

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('marketplace_items')
        .select(`
          *,
          profiles ( username )
        `)
        .eq('is_active', true);

      if (activeTab === 'sale') {
        query = query.eq('type', 'sale');
      } else if (activeTab === 'trade') {
        query = query.eq('type', 'trade');
      }

      if (searchTerm) {
        query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
      }
      if (categoryFilter && categoryFilter !== ALL_CATEGORIES_VALUE) {
        query = query.eq('category', categoryFilter);
      }
      if (priceRange.min) {
        query = query.gte('price', parseFloat(priceRange.min));
      }
      if (priceRange.max) {
        query = query.lte('price', parseFloat(priceRange.max));
      }

      if (sortBy === 'created_at_desc') {
        query = query.order('created_at', { ascending: false });
      } else if (sortBy === 'created_at_asc') {
        query = query.order('created_at', { ascending: true });
      } else if (sortBy === 'price_asc') {
        query = query.order('price', { ascending: true });
      } else if (sortBy === 'price_desc') {
        query = query.order('price', { ascending: false });
      }
      
      query = query.order('boosted', { ascending: false });


      const { data, error: dbError } = await query;

      if (dbError) throw dbError;
      setListings(data || []);
    } catch (err) {
      console.error("Error fetching listings:", err);
      setError(err.message || "Une erreur est survenue lors de la récupération des annonces.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter(ALL_CATEGORIES_VALUE);
    setPriceRange({ min: '', max: '' });
    setSortBy('created_at_desc');
    setActiveTab('all');
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
        ease: "easeOut"
      }
    }),
    exit: { opacity: 0, y: -20, transition: { duration: 0.2, ease: "easeIn" } }
  };


  return (
    <div className="container mx-auto py-8 px-4 md:px-0">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-500">
          La Boutique du Village
        </h1>
        <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
          Trouvez, vendez ou échangez du matériel de tennis avec les autres membres de VillagePoint.
        </p>
      </motion.div>
      
      <MarketplaceNav />

      <motion.div 
        className="mb-8 p-6 bg-card rounded-xl shadow-lg border border-border"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-2xl font-semibold mb-6 text-center text-primary">Trouver une bonne affaire</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6 items-end">
          <Input
            placeholder="Rechercher par mot-clé..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="lg:col-span-2"
          />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES_VALUE}>Toutes les catégories</SelectItem>
              {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="Trier par" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_at_desc">Plus récents</SelectItem>
              <SelectItem value="created_at_asc">Plus anciens</SelectItem>
              <SelectItem value="price_asc">Prix croissant</SelectItem>
              <SelectItem value="price_desc">Prix décroissant</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="number"
            placeholder="Prix min (€)"
            value={priceRange.min}
            onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
          />
          <Input
            type="number"
            placeholder="Prix max (€)"
            value={priceRange.max}
            onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
          />
          <Button onClick={handleResetFilters} variant="outline" className="lg:col-start-4">Réinitialiser</Button>
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
        <TabsList className="grid w-full grid-cols-3 md:w-1/2 mx-auto bg-muted/50 p-1 rounded-lg">
          <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md">Tout</TabsTrigger>
          <TabsTrigger value="sale" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md">À Vendre</TabsTrigger>
          <TabsTrigger value="trade" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md">Échanges</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading && (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="ml-4 text-lg text-muted-foreground">Chargement des annonces...</p>
        </div>
      )}
      {error && (
         <div className="bg-destructive/10 border border-destructive text-destructive p-6 rounded-lg flex flex-col items-center text-center shadow-md">
            <AlertCircle className="h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Oops! Quelque chose s'est mal passé.</h3>
            <p className="mb-4">{error}</p>
            <Button onClick={fetchListings} variant="destructive">
              Réessayer
            </Button>
        </div>
      )}
      {!loading && !error && listings.length === 0 && (
        <div className="text-center py-20 bg-card rounded-xl shadow-lg border border-border">
          <PackageSearch className="h-24 w-24 mx-auto text-muted-foreground/50 mb-6" />
          <h2 className="text-2xl font-semibold text-muted-foreground mb-2">Aucune annonce trouvée.</h2>
          <p className="text-muted-foreground mb-6">Essayez d'ajuster vos filtres ou revenez plus tard.</p>
          <Button onClick={handleResetFilters} variant="outline">Voir toutes les annonces</Button>
        </div>
      )}
      
      {!loading && !error && listings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {listings.map((listing, index) => (
              <motion.div
                key={listing.id}
                custom={index}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
              >
                <ListingItemCard listing={listing} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};