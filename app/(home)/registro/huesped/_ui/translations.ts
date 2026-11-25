export type Language = 'es' | 'en' | 'pt';

export interface TranslationStrings {
    // Header
    hotelName: string;
    onlineCheckIn: string;
    room: string;
    passenger: string;
    holder: string;
    companion: string;

    // Hero section
    badge: string;
    heroTitle: string;
    heroSubtitle: string;

    // Bento Card 1: Personal Info
    personalInfoTitle: string;
    requiredBadge: string;
    docType: string;
    docTypeSelect: string;
    docNumber: string;
    docNumberPlaceholder: string;
    searchBtn: string;
    searchingBtn: string;
    searchTitle: string;
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    fullName: string;
    fullNamePlaceholder: string;
    age: string;
    agePlaceholder: string;
    gender: string;
    genderMale: string;
    genderFemale: string;
    genderOther: string;
    country: string;
    countryPlaceholder: string;
    residenceCountry: string;
    residenceCountryPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    email: string;
    emailPlaceholder: string;

    // Bento Card 2: Itinerary
    itineraryTitle: string;
    stayBadge: string;
    address: string;
    addressPlaceholder: string;
    city: string;
    cityPlaceholder: string;
    motive: string;
    motiveTourism: string;
    motiveBusiness: string;
    motiveOther: string;
    origin: string;
    originPlaceholder: string;
    destination: string;
    destinationPlaceholder: string;
    transport: string;
    transportPlaceholder: string;

    // Bento Card 3: Attached file
    attachmentTitle: string;
    optionalBadge: string;
    attachmentDesc: string;
    dropzoneTitle: string;
    dropzoneSubtitle: string;
    viewFullImage: string;
    deleteFile: string;

    // Bento Card 4: Signature
    signatureTitle: string;
    signatureRegistered: string;
    signatureRequired: string;
    signatureInstructions: string;
    signatureInit: string;
    signatureLine: string;
    clearSignature: string;
    signatureCapturedTip: string;
    signatureDrawTip: string;
    signatureDisclaimer: string;
    signatureTapToSign: string;
    signatureActiveMode: string;
    signatureExpandBtn: string;
    signatureLockBtn: string;
    signatureModalTitle: string;
    signatureModalDesc: string;
    signatureConfirmBtn: string;
    signatureCancelBtn: string;
    signatureEditBtn: string;
    signatureLockedBadge: string;
    signatureActivateBtn: string;
    signatureInactiveWatermark: string;

    // Footer & Actions
    formForPassenger: string;
    instantNotice: string;
    savingBtn: string;
    submitBtn: string;

    // Success Screen
    checkInVerified: string;
    successTitle: (person: number) => string;
    successDesc: string;
    successRoom: string;
    titularLabel: string;
    documentLabel: string;
    guestFallback: string;
    successFootnote: string;

    // Form validation messages
    valDocType: string;
    valDocNumber: string;
    valFirstName: string;
    valLastName: string;
    valFullName: string;
    valAge: string;
    valCountry: string;
    valResidenceCountry: string;
    valPhone: string;

    // Toast alerts
    toastUnsupportedFormatTitle: string;
    toastUnsupportedFormatDesc: string;
    toastFileTooLargeTitle: string;
    toastFileTooLargeDesc: string;
    toastFileLoadedTitle: string;
    toastFileLoadedDesc: (fileName: string) => string;
    toastIncompleteSearchTitle: string;
    toastIncompleteSearchDesc: string;
    toastSearchSuccessTitle: string;
    toastSearchSuccessDesc: string;
    toastNoResultsTitle: string;
    toastNoResultsDesc: string;
    toastConnectionErrorTitle: string;
    toastConnectionErrorDesc: string;
    toastSignatureRequiredTitle: string;
    toastSignatureRequiredDesc: string;
    toastFieldsRequiredTitle: string;
    toastFieldsRequiredDesc: string;
    toastSuccessTitle: string;
    toastFailedTitle: string;
    toastFailedDesc: string;
    toastServerErrorTitle: string;
    toastServerErrorDesc: string;
}

export const translations: Record<Language, TranslationStrings> = {
    es: {
        hotelName: 'Hotel Sol de Cusco',
        onlineCheckIn: 'Online Check-In',
        room: 'Habitación',
        passenger: 'Pasajero',
        holder: '(Titular)',
        companion: '(Acompañante)',
        badge: 'FICHA DIGITAL DE ALOJAMIENTO',
        heroTitle: 'Registro de Huésped & Ficha Digital',
        heroSubtitle: 'Complete sus datos personales, información de viaje y confirme su firma autógrafa para una recepción ágil y sin esperas.',
        personalInfoTitle: 'Información Personal & Documento',
        requiredBadge: 'Obligatorio',
        docType: 'Tipo de Documento',
        docTypeSelect: 'Seleccionar...',
        docNumber: 'Número de Documento',
        docNumberPlaceholder: 'Ej: 70654321',
        searchBtn: 'Buscar',
        searchingBtn: 'Buscando...',
        searchTitle: 'Consultar padrón',
        firstName: 'Nombres',
        firstNamePlaceholder: 'Ej: Juan Carlos',
        lastName: 'Apellidos',
        lastNamePlaceholder: 'Ej: Pérez Gómez',
        fullName: 'Nombre Completo',
        fullNamePlaceholder: 'Ej: Juan Carlos Pérez Gómez',
        age: 'Edad',
        agePlaceholder: 'Ej: 28',
        gender: 'Género',
        genderMale: 'Masculino',
        genderFemale: 'Femenino',
        genderOther: 'Otro',
        country: 'País del pasaporte',
        countryPlaceholder: 'Buscar país del pasaporte...',
        residenceCountry: 'País de Residencia',
        residenceCountryPlaceholder: 'Buscar país de residencia...',
        phone: 'Teléfono / WhatsApp',
        phonePlaceholder: 'Ej: +51 987654321',
        email: 'Correo Electrónico (Opcional)',
        emailPlaceholder: 'juan.perez@gmail.com',
        itineraryTitle: 'Procedencia & Itinerario',
        stayBadge: 'Estadía',
        address: 'Dirección de Residencia',
        addressPlaceholder: 'Calle, avenida o urbanización',
        city: 'Ciudad',
        cityPlaceholder: 'Ej: Arequipa',
        motive: 'Motivo',
        motiveTourism: 'Turismo',
        motiveBusiness: 'Negocios',
        motiveOther: 'Otro',
        origin: 'Procedencia',
        originPlaceholder: 'Lugar de origen',
        destination: 'Destino Siguiente',
        destinationPlaceholder: 'Próximo destino',
        transport: 'Medio de Transporte',
        transportPlaceholder: 'Ej: Aéreo (Vuelo LA2034), Terrestre...',
        attachmentTitle: 'Documento Adjunto (Foto o PDF)',
        optionalBadge: 'Opcional',
        attachmentDesc: 'Puede tomar una foto o adjuntar una copia de su DNI o Pasaporte para agilizar su verificación.',
        dropzoneTitle: 'Haga clic o arrastre su documento aquí',
        dropzoneSubtitle: 'Formatos admitidos: PNG, JPG, WEBP o PDF (máx. 10MB)',
        viewFullImage: 'Ver imagen completa',
        deleteFile: 'Eliminar archivo',
        signatureTitle: 'Firma Digital del Huésped',
        signatureRegistered: 'Firma Registrada',
        signatureRequired: 'Firma Obligatoria',
        signatureInstructions: 'Por favor dibuje su firma en el siguiente recuadro usando su dedo en pantalla táctil o el cursor del mouse.',
        signatureInit: 'Iniciando panel de firma digital...',
        signatureLine: 'Línea de firma',
        clearSignature: 'Limpiar Trazo',
        signatureCapturedTip: 'Trazo capturado satisfactoriamente',
        signatureDrawTip: 'Dibuje su trazo dentro del recuadro',
        signatureDisclaimer: 'Al firmar digitalmente, certifico que los datos provistos en esta ficha son verídicos y acepto los términos de hospedaje del hotel.',
        signatureTapToSign: 'Toque aquí para activar el área de firma',
        signatureActiveMode: 'Modo firma activo: dibuje dentro del recuadro',
        signatureExpandBtn: 'Ampliar pantalla',
        signatureLockBtn: 'Fijar firma',
        signatureModalTitle: 'Firma Digital en Pantalla Completa',
        signatureModalDesc: 'Dibuje su firma con total comodidad usando toda la pantalla. Al finalizar, pulse Guardar Firma.',
        signatureConfirmBtn: 'Guardar Firma',
        signatureCancelBtn: 'Cancelar',
        signatureEditBtn: 'Modificar trazo',
        signatureLockedBadge: 'Firma fijada · Toque "Modificar trazo" para editar',
        signatureActivateBtn: 'Activar para firmar',
        signatureInactiveWatermark: 'Área inactiva para desplazamiento libre en celular',
        formForPassenger: 'Ficha de Registro para el',
        instantNotice: 'Al enviar, la recepción recibirá instantáneamente su ficha y firma para el check-in.',
        savingBtn: 'Guardando Registro...',
        submitBtn: 'Confirmar y Enviar Registro',
        checkInVerified: 'Check-in Verificado',
        successTitle: (person) => `¡Registro de Pasajero #${person} Completado!`,
        successDesc: 'Sus datos personales, itinerario y firma autógrafa han sido registrados con éxito en el sistema del hotel para la',
        successRoom: 'Habitación',
        titularLabel: 'Titular del Registro',
        documentLabel: 'Documento',
        guestFallback: 'Huésped Registrado',
        successFootnote: 'Puede cerrar esta ventana o regresar con el recepcionista para recibir su llave o tarjeta de acceso.',
        valDocType: 'Seleccione un tipo de documento',
        valDocNumber: 'Ingrese su número de documento',
        valFirstName: 'El nombre es requerido',
        valLastName: 'Los apellidos son requeridos',
        valFullName: 'El nombre completo es requerido',
        valAge: 'Ingrese edad',
        valCountry: 'Seleccione país del pasaporte',
        valResidenceCountry: 'Seleccione país de residencia',
        valPhone: 'Ingrese teléfono',
        toastUnsupportedFormatTitle: 'Formato no soportado',
        toastUnsupportedFormatDesc: 'Solo se permiten imágenes (PNG, JPG, WEBP) o documentos PDF.',
        toastFileTooLargeTitle: 'Archivo demasiado pesado',
        toastFileTooLargeDesc: 'El documento no debe exceder los 10MB.',
        toastFileLoadedTitle: 'Documento cargado',
        toastFileLoadedDesc: (fileName) => `${fileName} listo para enviar.`,
        toastIncompleteSearchTitle: 'Datos incompletos',
        toastIncompleteSearchDesc: 'Seleccione un tipo de documento e ingrese el número antes de buscar.',
        toastSearchSuccessTitle: 'Búsqueda exitosa',
        toastSearchSuccessDesc: 'Información del titular cargada automáticamente.',
        toastNoResultsTitle: 'Sin resultados automáticos',
        toastNoResultsDesc: 'No se encontraron datos en el padrón. Puede ingresar sus nombres manualmente.',
        toastConnectionErrorTitle: 'Error de conexión',
        toastConnectionErrorDesc: 'No fue posible consultar el documento en este momento.',
        toastSignatureRequiredTitle: 'Firma requerida',
        toastSignatureRequiredDesc: 'Por favor dibuje y confirme su firma en el panel antes de enviar.',
        toastFieldsRequiredTitle: 'Campos requeridos',
        toastFieldsRequiredDesc: 'Revise que su documento, nombre completo y teléfono estén completos.',
        toastSuccessTitle: '¡Registro Exitoso!',
        toastFailedTitle: 'No se pudo completar',
        toastFailedDesc: 'Verifique sus datos y vuelva a intentar.',
        toastServerErrorTitle: 'Error de servidor',
        toastServerErrorDesc: 'Ocurrió un problema de red. Por favor intente nuevamente.',
    },
    en: {
        hotelName: 'Hotel Sol de Cusco',
        onlineCheckIn: 'Online Check-In',
        room: 'Room',
        passenger: 'Guest',
        holder: '(Primary)',
        companion: '(Companion)',
        badge: 'DIGITAL ACCOMMODATION FORM',
        heroTitle: 'Guest Registration & Digital Form',
        heroSubtitle: 'Complete your personal details, travel info and confirm your digital signature for a faster check-in at reception.',
        personalInfoTitle: 'Personal Information & ID',
        requiredBadge: 'Required',
        docType: 'Document Type',
        docTypeSelect: 'Select...',
        docNumber: 'Document Number',
        docNumberPlaceholder: 'Ex: 70654321 / Passport',
        searchBtn: 'Search',
        searchingBtn: 'Searching...',
        searchTitle: 'Check document registry',
        firstName: 'First Name(s)',
        firstNamePlaceholder: 'Ex: John Carlos',
        lastName: 'Last Name(s)',
        lastNamePlaceholder: 'Ex: Doe Smith',
        fullName: 'Full Name',
        fullNamePlaceholder: 'Ex: John Carlos Doe Smith',
        age: 'Age',
        agePlaceholder: 'Ex: 28',
        gender: 'Gender',
        genderMale: 'Male',
        genderFemale: 'Female',
        genderOther: 'Other',
        country: 'Passport Country',
        countryPlaceholder: 'Search passport country...',
        residenceCountry: 'Country of Residence',
        residenceCountryPlaceholder: 'Search country of residence...',
        phone: 'Phone / WhatsApp',
        phonePlaceholder: 'Ex: +1 555 123 4567',
        email: 'Email Address (Optional)',
        emailPlaceholder: 'john.smith@gmail.com',
        itineraryTitle: 'Origin & Itinerary',
        stayBadge: 'Stay',
        address: 'Residential Address',
        addressPlaceholder: 'Street, avenue or residence',
        city: 'City',
        cityPlaceholder: 'Ex: New York',
        motive: 'Purpose of Trip',
        motiveTourism: 'Tourism',
        motiveBusiness: 'Business',
        motiveOther: 'Other',
        origin: 'Origin City / Country',
        originPlaceholder: 'Place of departure',
        destination: 'Next Destination',
        destinationPlaceholder: 'Next destination',
        transport: 'Mode of Transport',
        transportPlaceholder: 'Ex: Flight (LA2034), Ground, Train...',
        attachmentTitle: 'Attached ID (Photo or PDF)',
        optionalBadge: 'Optional',
        attachmentDesc: 'You can take a photo or attach a copy of your ID or Passport to expedite check-in.',
        dropzoneTitle: 'Click or drag your document here',
        dropzoneSubtitle: 'Supported formats: PNG, JPG, WEBP or PDF (max. 10MB)',
        viewFullImage: 'View full image',
        deleteFile: 'Remove file',
        signatureTitle: 'Guest Digital Signature',
        signatureRegistered: 'Signature Recorded',
        signatureRequired: 'Signature Required',
        signatureInstructions: 'Please draw your signature in the box below using your touchscreen or mouse.',
        signatureInit: 'Initializing signature pad...',
        signatureLine: 'Signature line',
        clearSignature: 'Clear Signature',
        signatureCapturedTip: 'Signature captured successfully',
        signatureDrawTip: 'Draw your signature inside the box',
        signatureDisclaimer: 'By signing digitally, I certify that the information provided is accurate and agree to the hotel accommodation terms.',
        signatureTapToSign: 'Tap here to activate the signature pad',
        signatureActiveMode: 'Active signing mode: draw inside the box',
        signatureExpandBtn: 'Fullscreen pad',
        signatureLockBtn: 'Lock signature',
        signatureModalTitle: 'Fullscreen Digital Signature',
        signatureModalDesc: 'Draw your signature comfortably using the entire screen. When finished, tap Save Signature.',
        signatureConfirmBtn: 'Save Signature',
        signatureCancelBtn: 'Cancel',
        signatureEditBtn: 'Edit signature',
        signatureLockedBadge: 'Signature locked · Tap "Edit signature" to change',
        signatureActivateBtn: 'Activate to sign',
        signatureInactiveWatermark: 'Pad inactive for free mobile scrolling',
        formForPassenger: 'Registration form for',
        instantNotice: 'Upon submission, reception will immediately receive your form and signature for check-in.',
        savingBtn: 'Saving Registration...',
        submitBtn: 'Confirm & Submit Registration',
        checkInVerified: 'Check-in Verified',
        successTitle: (person) => `Guest #${person} Registration Complete!`,
        successDesc: 'Your personal details, itinerary and handwritten signature have been successfully recorded in the hotel system for',
        successRoom: 'Room',
        titularLabel: 'Primary Registered Guest',
        documentLabel: 'Document',
        guestFallback: 'Registered Guest',
        successFootnote: 'You can close this window or return to the reception desk to collect your key or room card.',
        valDocType: 'Please select a document type',
        valDocNumber: 'Please enter your document number',
        valFirstName: 'First name is required',
        valLastName: 'Last names are required',
        valFullName: 'Full name is required',
        valAge: 'Please enter your age',
        valCountry: 'Please select passport country',
        valResidenceCountry: 'Please select your country of residence',
        valPhone: 'Please enter your phone number',
        toastUnsupportedFormatTitle: 'Unsupported format',
        toastUnsupportedFormatDesc: 'Only images (PNG, JPG, WEBP) or PDF files are supported.',
        toastFileTooLargeTitle: 'File too large',
        toastFileTooLargeDesc: 'The file size cannot exceed 10MB.',
        toastFileLoadedTitle: 'Document uploaded',
        toastFileLoadedDesc: (fileName) => `${fileName} ready to submit.`,
        toastIncompleteSearchTitle: 'Incomplete information',
        toastIncompleteSearchDesc: 'Please select a document type and enter the number before searching.',
        toastSearchSuccessTitle: 'Search successful',
        toastSearchSuccessDesc: 'Guest details retrieved automatically.',
        toastNoResultsTitle: 'No automatic records found',
        toastNoResultsDesc: 'No record found in the registry. You can enter your names manually.',
        toastConnectionErrorTitle: 'Connection error',
        toastConnectionErrorDesc: 'Could not connect to document verification service.',
        toastSignatureRequiredTitle: 'Signature required',
        toastSignatureRequiredDesc: 'Please sign in the box before submitting.',
        toastFieldsRequiredTitle: 'Required fields missing',
        toastFieldsRequiredDesc: 'Please verify that document, full name, and phone are complete.',
        toastSuccessTitle: 'Registration Successful!',
        toastFailedTitle: 'Could not complete registration',
        toastFailedDesc: 'Please verify your information and try again.',
        toastServerErrorTitle: 'Server error',
        toastServerErrorDesc: 'A network problem occurred. Please try again.',
    },
    pt: {
        hotelName: 'Hotel Sol de Cusco',
        onlineCheckIn: 'Check-In Online',
        room: 'Quarto',
        passenger: 'Hóspede',
        holder: '(Titular)',
        companion: '(Acompanhante)',
        badge: 'FICHA DIGITAL DE HOSPEDAGEM',
        heroTitle: 'Registro de Hóspede & Ficha Digital',
        heroSubtitle: 'Preencha seus dados pessoais, informações de viagem e confirme sua assinatura digital para uma recepção ágil e sem esperas.',
        personalInfoTitle: 'Informações Pessoais & Documento',
        requiredBadge: 'Obrigatório',
        docType: 'Tipo de Documento',
        docTypeSelect: 'Selecionar...',
        docNumber: 'Número do Documento',
        docNumberPlaceholder: 'Ex: 70654321 / Passaporte',
        searchBtn: 'Buscar',
        searchingBtn: 'Buscando...',
        searchTitle: 'Consultar cadastro',
        firstName: 'Nomes',
        firstNamePlaceholder: 'Ex: João Carlos',
        lastName: 'Sobrenomes',
        lastNamePlaceholder: 'Ex: Silva Santos',
        fullName: 'Nome Completo',
        fullNamePlaceholder: 'Ex: João Carlos Silva Santos',
        age: 'Idade',
        agePlaceholder: 'Ex: 28',
        gender: 'Gênero',
        genderMale: 'Masculino',
        genderFemale: 'Feminino',
        genderOther: 'Outro',
        country: 'País do passaporte',
        countryPlaceholder: 'Buscar país do passaporte...',
        residenceCountry: 'País de Residência',
        residenceCountryPlaceholder: 'Buscar país de residência...',
        phone: 'Telefone / WhatsApp',
        phonePlaceholder: 'Ex: +55 11 98765-4321',
        email: 'E-mail (Opcional)',
        emailPlaceholder: 'carlos.silva@gmail.com',
        itineraryTitle: 'Procedência & Itinerário',
        stayBadge: 'Estadia',
        address: 'Endereço Residencial',
        addressPlaceholder: 'Rua, avenida ou bairro',
        city: 'Cidade',
        cityPlaceholder: 'Ex: São Paulo',
        motive: 'Motivo da Viagem',
        motiveTourism: 'Turismo',
        motiveBusiness: 'Negócios',
        motiveOther: 'Outro',
        origin: 'Procedência',
        originPlaceholder: 'Local de origem',
        destination: 'Próximo Destino',
        destinationPlaceholder: 'Próximo destino',
        transport: 'Meio de Transporte',
        transportPlaceholder: 'Ex: Aéreo (Voo LA2034), Ônibus, Carro...',
        attachmentTitle: 'Documento Anexo (Foto ou PDF)',
        optionalBadge: 'Opcional',
        attachmentDesc: 'Você pode tirar uma foto ou anexar uma cópia do seu documento ou passaporte para agilizar a verificação.',
        dropzoneTitle: 'Clique ou arraste seu documento aqui',
        dropzoneSubtitle: 'Formatos aceitos: PNG, JPG, WEBP ou PDF (máx. 10MB)',
        viewFullImage: 'Ver imagem completa',
        deleteFile: 'Excluir arquivo',
        signatureTitle: 'Assinatura Digital do Hóspede',
        signatureRegistered: 'Assinatura Registrada',
        signatureRequired: 'Assinatura Obrigatória',
        signatureInstructions: 'Por favor, desenhe sua assinatura no quadro abaixo usando o dedo na tela sensível ao toque ou o cursor do mouse.',
        signatureInit: 'Iniciando painel de assinatura digital...',
        signatureLine: 'Linha de assinatura',
        clearSignature: 'Limpar Assinatura',
        signatureCapturedTip: 'Assinatura capturada com sucesso',
        signatureDrawTip: 'Desenhe sua assinatura dentro do quadro',
        signatureDisclaimer: 'Ao assinar digitalmente, certifico que as informações fornecidas são verdadeiras e aceito os termos de hospedagem do hotel.',
        signatureTapToSign: 'Toque aqui para ativar a área de assinatura',
        signatureActiveMode: 'Modo de assinatura ativo: desenhe dentro do quadro',
        signatureExpandBtn: 'Tela cheia',
        signatureLockBtn: 'Fixar assinatura',
        signatureModalTitle: 'Assinatura Digital em Tela Cheia',
        signatureModalDesc: 'Desenhe sua assinatura com conforto usando toda a tela. Ao finalizar, clique em Salvar Assinatura.',
        signatureConfirmBtn: 'Salvar Assinatura',
        signatureCancelBtn: 'Cancelar',
        signatureEditBtn: 'Modificar assinatura',
        signatureLockedBadge: 'Assinatura fixada · Toque em "Modificar" para editar',
        signatureActivateBtn: 'Ativar para assinar',
        signatureInactiveWatermark: 'Área inativa para rolagem livre no celular',
        formForPassenger: 'Ficha de Registro para o',
        instantNotice: 'Ao enviar, a recepção receberá instantaneamente sua ficha e assinatura para o check-in.',
        savingBtn: 'Salvando Registro...',
        submitBtn: 'Confirmar e Enviar Registro',
        checkInVerified: 'Check-in Verificado',
        successTitle: (person) => `Registro do Hóspede #${person} Concluído!`,
        successDesc: 'Seus dados pessoais, itinerário e assinatura autógrafa foram registrados com sucesso no sistema do hotel para o',
        successRoom: 'Quarto',
        titularLabel: 'Titular do Registro',
        documentLabel: 'Documento',
        guestFallback: 'Hóspede Registrado',
        successFootnote: 'Você pode fechar esta janela ou retornar à recepção para receber sua chave ou cartão de acesso.',
        valDocType: 'Selecione um tipo de documento',
        valDocNumber: 'Insira o número do documento',
        valFirstName: 'O nome é obrigatório',
        valLastName: 'Os sobrenomes são obrigatórios',
        valFullName: 'O nome completo é obrigatório',
        valAge: 'Insira a idade',
        valCountry: 'Selecione o país do passaporte',
        valResidenceCountry: 'Selecione o país de residência',
        valPhone: 'Insira o telefone',
        toastUnsupportedFormatTitle: 'Formato não suportado',
        toastUnsupportedFormatDesc: 'Apenas imagens (PNG, JPG, WEBP) ou documentos PDF são permitidos.',
        toastFileTooLargeTitle: 'Arquivo muito grande',
        toastFileTooLargeDesc: 'O documento não deve exceder 10MB.',
        toastFileLoadedTitle: 'Documento carregado',
        toastFileLoadedDesc: (fileName) => `${fileName} pronto para enviar.`,
        toastIncompleteSearchTitle: 'Dados incompletos',
        toastIncompleteSearchDesc: 'Selecione um tipo de documento e insira o número antes de buscar.',
        toastSearchSuccessTitle: 'Busca bem-sucedida',
        toastSearchSuccessDesc: 'Informações do titular carregadas automaticamente.',
        toastNoResultsTitle: 'Sem resultados automáticos',
        toastNoResultsDesc: 'Nenhum registro encontrado no cadastro. Você pode inserir seus dados manualmente.',
        toastConnectionErrorTitle: 'Erro de conexão',
        toastConnectionErrorDesc: 'Não foi possível consultar o documento no momento.',
        toastSignatureRequiredTitle: 'Assinatura obrigatória',
        toastSignatureRequiredDesc: 'Por favor, desenhe e confirme sua assinatura no painel antes de enviar.',
        toastFieldsRequiredTitle: 'Campos obrigatórios',
        toastFieldsRequiredDesc: 'Verifique se documento, nome completo e telefone estão preenchidos.',
        toastSuccessTitle: 'Registro Bem-sucedido!',
        toastFailedTitle: 'Não foi possível concluir',
        toastFailedDesc: 'Verifique seus dados e tente novamente.',
        toastServerErrorTitle: 'Erro no servidor',
        toastServerErrorDesc: 'Ocorreu um problema de conexão. Por favor, tente novamente.',
    },
};
