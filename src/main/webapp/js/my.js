function get_players(page_number) {
    $("tr:has(td)").remove();
    let url = "/rest/players?";
    let totalCount = getCount();
    let countPerPage = $("#count").val();
    if (countPerPage == null) {
        countPerPage = 3;
    }
    url = url.concat("pageSize=").concat(countPerPage);
    if (page_number == null) {
        page_number = 0;
    }
    url = url.concat("&pageNumber=").concat(page_number);
    $.get(url, function (response) {
        $.each(response, function (i, item) {
            $('<tr>').html("<td>"
                + item.id + "</td><td>"
                + item.name + "</td><td>"
                + item.title + "</td><td>"
                + item.race + "</td><td>"
                + item.profession + "</td><td>"
                + item.level + "</td><td>"
                + new Date(item.birthday).toLocaleDateString() + "</td><td>"
                + item.banned + "</td><td>"
                + "<button id='button_edit_" + item.id + "' onclick='editAcc(" + item.id + ")'>"
                + "<img src='/img/edit.png'>"
                + "</button>" + "</td><td>"
                + "<button id='button_delete_" + item.id + "' onclick='deleteAcc(" + item.id + ")'>"
                + "<img src='/img/delete.png'>"
                + "</button>" + "</td>"
            ).appendTo("#t1");
        });
    });

    let pagesCount = Math.ceil(totalCount / countPerPage);
    $("button.pgn_btn_styled").remove();
    for (let i = 0; i < pagesCount; i++) {
        let button_tag = "<button>" + (i + 1) + "</button>";
        let btn = $(button_tag)
            .attr('id', "paging_button" + i)
            .attr('onclick', "get_players(" + i + ")")
            .addClass('pgn_btn_styled');
        $('#paging').append(btn);
    }
    let current_page = "#paging_button" + page_number;
    $(current_page).addClass("current");
}

$(document).ready(function () {
    get_players();
});

function getCount() {
    let url = "/rest/players/count";
    let res = 0;
    $.ajax({
        url: url,
        async: false,
        success: function (result) {
            res = parseInt(result);
        }
    })
    return res;
}

function deleteAcc(id) {
    let url = "/rest/players/" + id;
    $.ajax({
        url: url,
        type: "DELETE",
        success: function () {
            get_players(getCurrentPage());
        }
    });
}

function editAcc(id) {
    let ident_edit = "#button_edit_" + id;
    let ident_delete = "#button_delete_" + id;
    $(ident_delete).remove();
    let save_img_tag = "<img src='/img/save.png'>";
    $(ident_edit).html(save_img_tag);

    let current_element = $(ident_edit).parent().parent();
    let child = current_element[0].children;

    let td_name = child[1];
    td_name.innerHTML = "<input id='input_name_" + id + "' type='text' value='" + td_name.innerHTML + "'>";

    let td_title = child[2];
    td_title.innerHTML = "<input id='input_title_" + id + "' type='text' value='" + td_title.innerHTML + "'>";

    let td_race = child[3];
    let race_id = "#select_race_" + id;
    let current_race = td_race.innerHTML;
    td_race.innerHTML = getDropdownRaceHtml(id);
    $(race_id).val(current_race).change();

    let td_prof = child[4];
    let prof_id = "#select_prof_" + id;
    let current_prof = td_prof.innerHTML;
    td_prof.innerHTML = getDropdownProfHtml(id);
    $(prof_id).val(current_prof).change();

    let td_ban = child[7];
    let ban_id = "#select_banned_" + id;
    let current_ban = td_ban.innerHTML;
    td_ban.innerHTML = getDropdownBanHtml(id);
    $(ban_id).val(current_ban).change();

    let property_save_tag = "saveAcc(" + id + ")";
    $(ident_edit).attr('onclick', property_save_tag);
}

function createAcc() {
    let value_name = $("#input_name_new").val();
    let value_title = $("#input_title_new").val();
    let value_race = $("#input_race_new").val();
    let value_prof = $("#input_prof_new").val();
    let value_level = $("#input_level_new").val();
    let value_birthday = $("#input_birthday_new").val();
    let value_ban = $("#input_banned_new").val();

    let url = "/rest/players/";
    $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        contentType: 'application/json;charset=UTF-8',
        async: false,
        data: JSON.stringify({
            "name": value_name,
            "title": value_title,
            "race": value_race,
            "profession": value_prof,
            "level": value_level,
            "birthday": new Date(value_birthday).getTime(),
            "banned": value_ban
        }),
        success: function () {
            $("#input_name_new").val("");
            $("#input_title_new").val("");
            $("#input_race_new").val("");
            $("#input_prof_new").val("");
            $("#input_level_new").val("");
            $("#input_birthday_new").val("");
            $("#input_banned_new").val("");
            get_players(getCurrentPage());
        }
    });
}

function saveAcc(id) {
    let value_name = $("#input_name_" + id).val();
    let value_title = $("#input_title_" + id).val();
    let value_race = $("#select_race_" + id).val();
    let value_prof = $("#select_prof_" + id).val();
    let value_ban = $("#select_banned_" + id).val();

    let url = "/rest/players/" + id;
    $.ajax({
        url: url,
        type: 'POST',
        dataType: 'json',
        contentType: 'application/json;charset=UTF-8',
        async: false,
        data: JSON.stringify({
            "name": value_name,
            "title": value_title,
            "race": value_race,
            "profession": value_prof,
            "banned": value_ban
        }),
        success: function () {
            get_players(getCurrentPage());
        }
    });
}

function getDropdownRaceHtml(id) {
    let race_id = "select_race_" + id;
    return "<label for='race'></label>"
        + "<select id='" + race_id + "' name='race'>"
        + "<option value='HUMAN'>HUMAN</option>"
        + "<option value='DWARF'>DWARF</option>"
        + "<option value='ELF'>ELF</option>"
        + "<option value='GIANT'>GIANT</option>"
        + "<option value='ORC'>ORC</option>"
        + "<option value='TROLL'>TROLL</option>"
        + "<option value='HOBBIT'>HOBBIT</option>"
        + "</select>";
}

function getDropdownProfHtml(id) {
    let prof_id = "select_prof_" + id;
    return "<label for='prof'></label>"
        + "<select id='" + prof_id + "' name='prof'>"
        + "<option value='WARRIOR'>WARRIOR</option>"
        + "<option value='ROGUE'>ROGUE</option>"
        + "<option value='SORCERER'>SORCERER</option>"
        + "<option value='CLERIC'>CLERIC</option>"
        + "<option value='PALADIN'>PALADIN</option>"
        + "<option value='NAZGUL'>NAZGUL</option>"
        + "<option value='WARLOCK'>WARLOCK</option>"
        + "<option value='DRUID'>DRUID</option>"
        + "</select>";
}

function getDropdownBanHtml(id) {
    let ban_id = "select_banned_" + id;
    return "<label for='ban'></label>"
        + "<select id='" + ban_id + "' name='ban'>"
        + "<option value='false'>false</option>"
        + "<option value='true'>true</option>"
        + "</select>";
}

function getCurrentPage() {
    let currentPage = $("#paging button.current").text();
    return parseInt(currentPage) - 1;
}