# Smart Car Web - Frontend

This is the frontend for the Smart Car Web project, built with Vue.js and Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

1.  **Install Dependencies**
    
    ```bash
npm install
```

2.  **Run the Development Server**

    ```bash
npm run dev
```
    
    The application will be available at `http://localhost:5173` (the port may vary).

## Adding Images and Videos

As requested, I have created folders for you to add your media files.

-   **Images**: Place your image files in the `frontend/public/images/` directory.
    You can then reference them in your components like this:
    
    ```html
    <img src="/images/your-image-name.jpg" alt="Description">
    ```

-   **Videos**: Place your video files in the `frontend/public/videos/` directory.
    You can then reference them using a video tag:
    
    ```html
    <video controls src="/videos/your-video-name.mp4"></video>
    ```

Any files in the `public` directory are served at the root path. They will be copied to the root of the distribution directory when the project is built.

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
