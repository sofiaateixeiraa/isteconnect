<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/images/logo-dark.png" />
    <img src="public/images/logo.png" alt="ISTEConnect - Portal de Estágios" width="500" />
  </picture>
</h1>

<p align="center">
  A web platform to manage internships at ISTEC: companies register and their supervisors publish offers, students apply, and supervisors and professors follow each internship from placement to final grade.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-FF2D20?logo=laravel&logoColor=white" alt="Laravel" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Inertia.js-9553E9?logo=inertia&logoColor=white" alt="Inertia.js" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-All%20Rights%20Reserved-red" alt="License" />
</p>

> Final project for the Advanced Web Applications Project course unit of the Software Development CTeSP at ISTEC Porto (academic year 2026/2027).  
> Developed as a group project.  
> Work in progress: the platform and this README are still being built.  
> Not an official ISTEC service (see [Disclaimer](#disclaimer)).

## Tech stack

| Area                     | Technology                                                                                                                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend                  | [Laravel](https://laravel.com/) 13 (PHP `^8.3`)                                                                                                                                                                                         |
| Frontend                 | [React](https://react.dev/) 19 with TypeScript, [Inertia.js](https://inertiajs.com/), [Tailwind CSS](https://tailwindcss.com/) 4, [shadcn/ui](https://ui.shadcn.com/) and [Vite](https://vite.dev/) (Laravel React starter kit)         |
| Database                 | PostgreSQL ([Supabase](https://supabase.com/))                                                                                                                                                                                          |
| Authentication           | [Laravel Fortify](https://laravel.com/docs/fortify): email and password with email verification and two-factor authentication (all users), and Google OAuth2 with the ISTEC institutional email (students, professors and coordinators) |
| Hosting                  | [Vercel](https://vercel.com/)                                                                                                                                                                                                           |
| Testing and code quality | PHPUnit, Laravel Pint, Larastan                                                                                                                                                                                                         |
| Prototyping              | Figma                                                                                                                                                                                                                                   |

## Project structure

```
ISTEConnect/
├── app/              # models, controllers, notifications, Fortify actions
├── config/           # application configuration
├── database/
│   ├── factories/    # model factories
│   ├── migrations/   # database schema
│   └── seeders/      # sample data
├── public/           # web root
├── resources/
│   ├── css/          # Tailwind styles
│   └── js/           # React pages, layouts and components
├── routes/           # web and settings routes
└── tests/            # automated tests
```

## Team

- [Sofia Teixeira](https://github.com/sofiaateixeiraa)
- [Raquel Azevedo](https://github.com/raquelazevedo2025043)
- [Carlos Costa](https://github.com/Karlos005)
- [Diogo Pereira](https://github.com/diogopereira2025136-hue)

## Acknowledgements

- [Laravel](https://laravel.com/), [React](https://react.dev/), [Inertia.js](https://inertiajs.com/), [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) and the open-source packages listed in `composer.json` and `package.json`.

## License

The source code of this project was written for a course assignment; all rights reserved by the authors (see [LICENSE](LICENSE)). The ISTEC name and logo belong to ISTEC and are not covered by this license.

## Disclaimer

ISTEConnect is an academic project made for educational purposes only. It is not an official ISTEC service and is not endorsed by ISTEC.
