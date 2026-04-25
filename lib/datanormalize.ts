

export const setDiaYMesYHora = (data: Date) => {
    const dia = data.getDate();
    const mes = data.getMonth() + 1;
    const hora = data.getHours();
    const minuto = data.getMinutes();
    return `${dia}/${mes} ${hora}:${minuto}`;
}

