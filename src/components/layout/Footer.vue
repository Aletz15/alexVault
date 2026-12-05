<!--
  Footer (pie de página) de AlexVault, parecido al de Steam pero más corto.
  Los links de Novedades, Próximos lanzamientos y Categorías llevan a su página (RouterLink).
  Todo lo demás (iconos, Privacidad, Soporte, etc.) solo se ve: todavía no hace nada.
-->
<template>
  <footer class="footer">
    <div class="footer__inner">
      <!-- Izquierda: logo, derechos e iconos -->
      <div class="footer__brand">
        <div class="footer__logo-row">
          <img src="/icons/Alogo.png" alt="AlexVault" class="footer__logo" />
          <span class="footer__name">AlexVault</span>
        </div>

        <p class="footer__copy">
          © 2026 AlexVault. Todos los derechos reservados. Todas las marcas registradas pertenecen
          a sus respectivos dueños.
        </p>

        <!-- Iconos de redes: solo para que se vean, no llevan a nada -->
        <div class="footer__socials">
          <!--<span class="footer__social">Y</span>
          <span class="footer__social">F</span>
          <span class="footer__social">X</span> -->
        </div>
      </div>

      <!-- Derecha: tres columnas de links -->
      <div class="footer__columns">
        <div class="footer__column">
          <h3 class="footer__title">ALEXVAULT</h3>
          <RouterLink to="/novedades" class="footer__link">Novedades</RouterLink>
          <RouterLink to="/proximos" class="footer__link">Próximos lanzamientos</RouterLink>
        </div>

        <div class="footer__column">
          <!-- <h3 class="footer__title">LEGAL</h3>
          <span class="footer__link">Privacidad</span> -->
        </div>

        <div class="footer__column">
          <h3 class="footer__title">MÁS</h3>
          <RouterLink to="/categorias" class="footer__link">Categorías</RouterLink>
          <!--<span class="footer__link">Mi cuenta</span> -->
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 56px;
  background: #05070a;
  border-top: 1px solid #1b2838;
  font-family: Arial, sans-serif;
}
 
.footer__inner {
  max-width: 1300px;
  margin: 0 auto;
  padding: 44px 20px 48px;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  gap: 48px;
}
 
.footer__brand {
  max-width: 380px;
}
 
.footer__logo-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}
 
.footer__logo {
  width: 38px;
  height: 38px;
}
 
.footer__name {
  color: #c7d5e0;
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}
 
.footer__copy {
  margin: 0 0 20px;
  color: #8f98a0;
  font-size: 0.75rem;
  line-height: 1.5;
}
 
.footer__socials {
  display: flex;
  gap: 10px;
}
 
.footer__social {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #1b2838;
  color: #8f98a0;
  font-size: 0.95rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
 
.footer__columns {
  display: flex;
  gap: 80px;
}
 
.footer__title {
  margin: 0 0 18px;
  color: #c7d5e0;
  font-size: 0.75rem;
  letter-spacing: 1px;
}
 
.footer__link {
  display: block;
  margin-bottom: 14px;
  color: #8f98a0;
  font-size: 0.9rem;
  text-decoration: none;
}
 
/* Solo los que son RouterLink (<a>) cambian al pasar el mouse */
a.footer__link:hover {
  color: #ffffff;
}
 
/* Celulares: la marca arriba y las columnas debajo, que pueden bajar de renglón */
@media (max-width: 700px) {
  .footer__inner {
    flex-direction: column;
    gap: 28px;
    padding: 28px 16px 32px;
  }
 
  .footer__columns {
    flex-wrap: wrap;
    gap: 24px 40px;
  }
}
</style>
 