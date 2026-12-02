<?php

namespace Database\Seeders;

use App\Models\MenuProduct;
use Illuminate\Database\Seeder;

class MenuProductSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'id' => 1,
                'name' => 'Lomo saltado',
                'category' => 'Platos criollos',
                'price' => 48.00,
                'status' => 'disponible',
                'badge' => 'El favorito de la casa',
                'description' => 'Lomo fino al wok, cebolla roja, tomate y papas doradas. Acompañado de arroz blanco.',
                'image' => 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                'orders' => 22,
                'sales' => 1530,
            ],
            [
                'id' => 2,
                'name' => 'Ají de gallina',
                'category' => 'Platos criollos',
                'price' => 36.00,
                'status' => 'disponible',
                'badge' => 'Tradición criolla',
                'description' => 'Pechuga deshilachada en crema sedosa de ají amarillo, nueces, huevo duro y aceituna botija.',
                'image' => 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
                'orders' => 14,
                'sales' => 864,
            ],
            [
                'id' => 3,
                'name' => 'Causa limeña',
                'category' => 'Platos criollos',
                'price' => 29.00,
                'status' => 'disponible',
                'badge' => '',
                'description' => 'Papa amarilla prensada con ají y limón, rellena de palta fuerte y pechuga al punto.',
                'image' => 'https://images.unsplash.com/photo-1535400255456-984241443b29?auto=format&fit=crop&w=600&q=80',
                'orders' => 11,
                'sales' => 319,
            ],
            [
                'id' => 4,
                'name' => 'Pisco sour',
                'category' => 'Bebidas',
                'price' => 29.00,
                'status' => 'disponible',
                'badge' => 'Clásico peruano · 4 oz',
                'description' => 'Pisco 100% uva quebranta, limón sutil, jarabe de goma y gotas de amargo de angostura.',
                'image' => 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80',
                'orders' => 18,
                'sales' => 504,
            ],
            [
                'id' => 5,
                'name' => 'Chicha morada',
                'category' => 'Bebidas',
                'price' => 12.00,
                'status' => 'disponible',
                'badge' => 'De maíz morado',
                'description' => 'Elaborada artesanalmente con piña golden, manzana, canela, clavo de olor y limón sutil.',
                'image' => 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=600&q=80',
                'orders' => 28,
                'sales' => 336,
            ],
            [
                'id' => 6,
                'name' => 'Refresco de maracuyá',
                'category' => 'Bebidas',
                'price' => 12.00,
                'status' => 'disponible',
                'badge' => '100% fruta',
                'description' => 'Jugo natural de maracuyá maduro con toque refrescante de hierbabuena.',
                'image' => 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
                'orders' => 16,
                'sales' => 192,
            ],
            [
                'id' => 7,
                'name' => 'Suspiro a la limeña',
                'category' => 'Postres',
                'price' => 18.00,
                'status' => 'disponible',
                'badge' => 'Receta de familia',
                'description' => 'Manjar blanco suave de yemas con merengue al vino oporto y canela fresca molida.',
                'image' => 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
                'orders' => 15,
                'sales' => 270,
            ],
            [
                'id' => 8,
                'name' => 'Picarones',
                'category' => 'Postres',
                'price' => 16.00,
                'status' => 'agotado',
                'badge' => 'Miel de higos',
                'description' => 'Aros crujientes de camote y zapallo bañados en miel tibia aromatizada de higos y naranja.',
                'image' => 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
                'orders' => 0,
                'sales' => 0,
            ],
            [
                'id' => 9,
                'name' => 'Mazamorra morada',
                'category' => 'Postres',
                'price' => 14.00,
                'status' => 'disponible',
                'badge' => 'Con frutas secas',
                'description' => 'Postre tradicional de maíz morado con guindones, orejones de durazno y canela.',
                'image' => 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80',
                'orders' => 8,
                'sales' => 112,
            ],
        ];

        foreach ($items as $item) {
            MenuProduct::updateOrCreate(['id' => $item['id']], $item);
        }
    }
}
