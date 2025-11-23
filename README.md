# E-commerce API Server

Este servidor provee una API RESTful para gestionar productos y carritos de compra para un e-commerce.

## Requisitos Previos

- **Node.js**: Asegúrate de tener instalado Node.js (versión 16 o superior recomendada). Puedes descargarlo de [nodejs.org](https://nodejs.org/).

## Instalación

1.  Abre una terminal en la carpeta raíz del proyecto:
    ```bash
    cd d:\backendOne
    ```

2.  Instala las dependencias:
    ```bash
    npm install
    ```

## Ejecución

Para iniciar el servidor:

```bash
npm start
```

El servidor se iniciará en el puerto **8080**.

## Endpoints (Pruebas con Postman)

### Productos (`/api/products`)

-   **GET /**: Listar todos los productos.
    -   Opcional: `?limit=5` para limitar resultados.
-   **GET /:pid**: Obtener un producto por ID.
-   **POST /**: Crear un nuevo producto.
    -   Body (JSON):
        ```json
        {
          "title": "Producto Prueba",
          "description": "Descripción del producto",
          "code": "ABC1234",
          "price": 150,
          "status": true,
          "stock": 25,
          "category": "Electrónica",
          "thumbnails": []
        }
        ```
-   **PUT /:pid**: Actualizar un producto.
-   **DELETE /:pid**: Eliminar un producto.

### Carritos (`/api/carts`)

-   **POST /**: Crear un nuevo carrito vacío.
-   **GET /:cid**: Listar productos de un carrito.
-   **POST /:cid/product/:pid**: Agregar un producto al carrito (incrementa cantidad si ya existe).

## Estructura del Proyecto

-   `src/app.js`: Punto de entrada del servidor.
-   `src/routes/`: Definición de rutas (Routers).
-   `src/productManager.js` & `cartManager.js`: Lógica de negocio y persistencia en archivos JSON.
-   `src/products.json` & `carts.json`: Base de datos (archivos).
