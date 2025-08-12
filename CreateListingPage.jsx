import React from 'react';
import { useUserData } from '@/hooks/useUserData';
import { useListingForm } from '@/hooks/marketplace/useListingForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { UploadCloud, XCircle, Loader2, PackagePlus } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = [
  "Raquettes", "Chaussures", "Textile Homme", "Textile Femme", "Balles", 
  "Sacs", "Cordages", "Grips & Surgrips", "Accessoires Divers", "Matériel Club"
];

const PhotoPreviewItem = ({ preview, onRemove }) => (
  <motion.div 
    className="relative group aspect-square"
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
  >
    <img src={preview} alt="Aperçu photo" className="w-full h-full object-cover rounded-lg border border-muted shadow-sm" />
    <Button
      type="button"
      variant="destructive"
      size="icon"
      className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive/80 hover:bg-destructive"
      onClick={onRemove}
    >
      <XCircle className="h-4 w-4" />
    </Button>
  </motion.div>
);

const PhotoUploadSlot = ({ onPhotoChange, uploadingPhotos, currentPhotoCount, maxPhotos }) => (
  <label htmlFor="photos" className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed border-muted-foreground/50 rounded-lg cursor-pointer hover:border-primary transition-colors bg-muted/20 hover:bg-muted/40">
    <UploadCloud className="h-10 w-10 text-muted-foreground/70 mb-2" />
    <span className="text-xs text-center text-muted-foreground">Ajouter photo{currentPhotoCount > 0 ? 's' : ''}</span>
    <input id="photos" type="file" multiple accept="image/*" onChange={onPhotoChange} className="hidden" disabled={uploadingPhotos || currentPhotoCount >= maxPhotos}/>
  </label>
);


export const CreateListingPage = () => {
  const { user: profile } = useUserData();
  const {
    title, setTitle,
    description, setDescription,
    price, setPrice,
    category, setCategory,
    location, setLocation,
    photos,
    photoPreviews,
    type, setType,
    tradePreferences, setTradePreferences,
    isSubmitting,
    uploadingPhotos,
    handlePhotoChange,
    removePhoto,
    handleSubmit,
    MAX_PHOTOS
  } = useListingForm(profile);

  return (
    <motion.div 
      className="max-w-2xl mx-auto py-8 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="shadow-xl border-border/80 bg-card/90 backdrop-blur-sm">
        <CardHeader className="text-center">
          <PackagePlus className="mx-auto h-16 w-16 text-primary mb-4" />
          <CardTitle className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-500">
            Créer une nouvelle annonce
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Partagez votre matériel avec la communauté VillagePoint.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="type" className="text-base font-semibold">Type d'annonce</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="type" className="text-base py-6">
                  <SelectValue placeholder="Sélectionnez le type d'annonce" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale" className="text-base">Vendre un article</SelectItem>
                  <SelectItem value="trade" className="text-base">Proposer un échange</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title" className="text-base font-semibold">Titre de l'annonce</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Raquette Babolat Pure Drive excellent état" required className="text-base py-6" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-base font-semibold">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Détaillez votre article, son état, etc." rows={5} required className="text-base py-3" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="category" className="text-base font-semibold">Catégorie</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger id="category" className="text-base py-6">
                    <SelectValue placeholder="Choisissez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => <SelectItem key={cat} value={cat} className="text-base">{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {type === 'sale' && (
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-base font-semibold">Prix (€)</Label>
                  <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ex: 50" required={type === 'sale'} min="0" step="0.01" className="text-base py-6" />
                </div>
              )}
            </div>

            {type === 'trade' && (
              <div className="space-y-2">
                <Label htmlFor="tradePreferences" className="text-base font-semibold">Objet souhaité en échange</Label>
                <Textarea id="tradePreferences" value={tradePreferences} onChange={(e) => setTradePreferences(e.target.value)} placeholder="Ex: Raquette Wilson Blade, taille de manche 3" rows={3} required={type === 'trade'} className="text-base py-3" />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="location" className="text-base font-semibold">Localisation</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex: Lyon, France" required className="text-base py-6" />
            </div>

            <div className="space-y-4">
              <Label className="text-base font-semibold">Photos (min 1, max {MAX_PHOTOS})</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {photoPreviews.map((preview, index) => (
                  <PhotoPreviewItem key={index} preview={preview} onRemove={() => removePhoto(index)} />
                ))}
                {photos.length < MAX_PHOTOS && (
                  <PhotoUploadSlot 
                    onPhotoChange={handlePhotoChange} 
                    uploadingPhotos={uploadingPhotos} 
                    currentPhotoCount={photos.length} 
                    maxPhotos={MAX_PHOTOS} 
                  />
                )}
              </div>
              {uploadingPhotos && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Téléversement en cours...</div>}
              {photos.length === 0 && <p className="text-sm text-destructive">Veuillez ajouter au moins une photo.</p>}
            </div>
            
            <Button type="submit" disabled={isSubmitting || uploadingPhotos || photos.length === 0 || !category} className="w-full text-lg py-7 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105">
              {isSubmitting ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <PackagePlus className="mr-2 h-6 w-6" />}
              Publier l'annonce
            </Button>
          </form>
        </CardContent>
        <CardFooter>
            <p className="text-xs text-muted-foreground text-center w-full">
                En publiant, vous acceptez les <a href="/cgu" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">CGU</a> de VillagePoint.
            </p>
        </CardFooter>
      </Card>
    </motion.div>
  );
};