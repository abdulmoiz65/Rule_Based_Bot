const KB = [
    {
      id: 'office_hours',
      patterns: {
        en: ['office hours', 'open hours', 'when are you open'],
        es: ['horario', 'horas de atención'],
        ar: ['ساعات العمل', 'متى تفتحون']
      },
      answer: {
        en: 'Office hours: Mon–Fri 9:00–17:00. Registrar: registrar@youruni.edu',
        es: 'Horario: Lun–Vie 9:00–17:00. Registro: registrar@youruni.edu',
        ar: 'ساعات العمل: الإثنين–الجمعة 9:00–17:00. السجل: registrar@youruni.edu'
      }
    },
    {
      id: 'fees',
      patterns: {
        en: ['tuition fees', 'how much is tuition', 'pay fees', 'payment'],
        es: ['matrícula', 'pago de tasas'],
        ar: ['الرسوم الدراسية', 'دفع الرسوم']
      },
      answer: {
        en: 'Tuition + payment options: https://youruni.edu/fees',
        es: 'Matrícula y pago: https://youruni.edu/fees',
        ar: 'تفاصيل الرسوم والدفع: https://youruni.edu/fees'
      }
    }
  ]
  export default KB