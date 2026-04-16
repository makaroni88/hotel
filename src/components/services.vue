<template>
    <section class="about">
    <h2 class="title">О нас</h2>

    <div class="content">
      <p class="text">
        HOTEL — это современный городской отель, созданный для тех,
        кто ценит комфорт, спокойствие и внимание к деталям.
      </p>

      <p class="text">
        Мы объединили минималистичный дизайн, продуманные номера
        и высокий уровень сервиса, чтобы ваше пребывание было
        максимально комфортным.
      </p>

      <div class="stats">
        <div class="stat">
          <span class="number">6</span>
          <span class="label">типов номеров</span>
        </div>
        <div class="stat">
          <span class="number">24/7</span>
          <span class="label">поддержка гостей</span>
        </div>
        <div class="stat">
          <span class="number">100%</span>
          <span class="label">комфорт</span>
        </div>
      </div>
    </div>
  </section>



  <section class="services">
    <div class="container">
      <h2>Услуги</h2>

      <div class="grid">
        <div class="card" v-for="service in services" :key="service.id">
          <div class="icon">—</div>
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const services = [
  {
    id: 1,
    title: 'Завтрак',
    description: 'Континентальный завтрак каждое утро в ресторане отеля.'
  },
  {
    id: 2,
    title: 'Wi-Fi',
    description: 'Бесплатный высокоскоростной интернет на всей территории.'
  },
  {
    id: 3,
    title: 'Трансфер',
    description: 'Трансфер из аэропорта и обратно по запросу.'
  },
  {
    id: 4,
    title: 'Уборка номера',
    description: 'Ежедневная уборка и смена полотенец.'
  },
  {
    id: 5,
    title: 'Парковка',
    description: 'Охраняемая парковка для гостей отеля.'
  },
  {
    id: 6,
    title: 'Ресепшен 24/7',
    description: 'Круглосуточная поддержка и помощь гостям.'
  }
]
</script>

<style scoped>
.about {
  max-width: 1000px;
  margin: 80px auto;
  padding: 50px 20px;
  background-color: #ffffff;
}

.title {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 40px;
  color: #111827;
}


.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.text {
  font-size: 15px;
  line-height: 1.7;
  color: #374151;
}


.stats {
  margin-top: 40px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid #000000;
  padding-top: 30px;
  gap: 20px;
}

.stat {
  text-align: center;
}

.number {
  display: block;
  font-size: 28px;
  font-weight: 600;
  color: #000000;
  margin-bottom: 6px;
}

.label {
  font-size: 13px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #000000;
}


@media (max-width: 700px) {
  .stats {
    grid-template-columns: 1fr;
  }
}



.services {
  background: #ffffff;
  padding: 80px 20px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

h2 {
  font-size: 28px;
  margin-bottom: 48px;
  color: #111827;
}


.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  padding: 32px;
  text-align: left;
}

.icon {
  width: 40px;
  height: 40px;
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  font-size: 18px;
  color: #6b7280;
}

.card h3 {
  font-size: 16px;
  margin-bottom: 10px;
  color: #111827;
}

.card p {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>